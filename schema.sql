-- =============================================================================
-- SCHEMA SQL — PROJETO TATUAGEM / PORTFOLIO
-- Target: Supabase (PostgreSQL 15+)
-- Data: 2026-07-07
-- =============================================================================
-- Este arquivo recria integralmente todas as entidades do projeto como tabelas
-- no Supabase, incluindo índices, Row Level Security (RLS) e sugestões de
-- Storage Buckets.
--
-- Tabelas criadas (9 entidades + auth.users nativa do Supabase):
--   1. site_settings        (SiteSettings)
--   2. portfolio_items      (PortfolioItem)
--   3. available_arts      (AvailableArt)
--   4. shop_products       (ShopProduct)
--   5. care_contents       (CareContent)
--   6. testimonials         (Testimonial)
--   7. institution_pages    (InstitutionPage)
--   8. link_items          (LinkItem)
--   9. anamneses            (Anamnese)
--
-- Convenções:
--   - id UUID gerado automaticamente
--   - created_at / updated_at gerados automaticamente
--   - created_by referenciando auth.users (equivalente ao created_by_id do Base44)
--   - Campos "order" entre aspas por ser palavra reservada
-- =============================================================================

-- =============================================================================
-- EXTENSÕES
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- gen_random_uuid()

-- =============================================================================
-- FUNÇÃO UTILITÁRIA: updated_at automático
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- TABELA DE PERFIL DE USUÁRIO (user_profiles)
-- =============================================================================
-- O Supabase possui auth.users nativa, mas sem o campo "role".
-- Esta tabela espelha auth.users e adiciona "role" ('admin' ou 'user'),
-- replicando o comportamento da entidade User do db.
--
-- É referenciada por TODAS as políticas RLS abaixo para verificar se o
-- usuário autenticado é admin.
-- =============================================================================
CREATE TABLE public.user_profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    full_name   TEXT,
    email       TEXT,
    role        TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user'))
);

CREATE TRIGGER trg_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: cria perfil automaticamente quando um usuário se registra no auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, role)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 'user');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Qualquer usuário autenticado pode ver seu próprio perfil
CREATE POLICY "user_profiles_self_read"
    ON public.user_profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- Apenas admins podem listar todos os usuários
CREATE POLICY "user_profiles_admin_read_all"
    ON public.user_profiles FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- Apenas admins podem atualizar role de outros usuários
CREATE POLICY "user_profiles_admin_update"
    ON public.user_profiles FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 1. SITE_SETTINGS  (Entity: SiteSettings)
-- =============================================================================
-- Tabela com configurações globais do site (perfil da artista, contato, bio).
-- Recomenda-se manter apenas 1 registro (singleton).
--
-- Campos:
--   profile_photo   TEXT         — URL da foto de perfil (opcional)
--   artist_name     TEXT         — Nome da artista (obrigatório)
--   bio             TEXT         — Texto de apresentação/biografia (opcional)
--   instagram_url   TEXT         — Link do Instagram (opcional)
--   whatsapp_number TEXT         — Número do WhatsApp (opcional)
--
-- Padrão:
--   id         UUID PK
--   created_at TIMESTAMPTZ DEFAULT NOW()
--   updated_at TIMESTAMPTZ DEFAULT NOW()
--   created_by UUID FK → auth.users(id)
--
-- Índices:
--   (nenhum adicional necessário — tabela singleton)
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS:
--   SELECT  → público (qualquer visitante pode ler)
--   INSERT  → apenas admins
--   UPDATE  → apenas admins
--   DELETE  → apenas admins
-- =============================================================================
CREATE TABLE public.site_settings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    created_by      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    profile_photo   TEXT,
    artist_name     TEXT NOT NULL,
    bio             TEXT,
    instagram_url   TEXT,
    whatsapp_number TEXT
);

CREATE TRIGGER trg_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_settings_public_read"
    ON public.site_settings FOR SELECT
    USING (true);

CREATE POLICY "site_settings_admin_write"
    ON public.site_settings FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 2. PORTFOLIO_ITEMS  (Entity: PortfolioItem)
-- =============================================================================
-- Trabalhos/tatuagens do portfólio.
--
-- Campos:
--   title       TEXT         — Título do trabalho (obrigatório)
--   description TEXT         — Descrição (opcional)
--   category    TEXT         — Categoria/tema (opcional)
--   image_url   TEXT         — URL da imagem capa (opcional)
--   image_urls  TEXT[]       — URLs das imagens, até 5 (opcional)
--   featured    BOOLEAN      — Destaque na home (padrão false)
--   "order"     NUMERIC      — Ordem de exibição (padrão 0)
--
-- Índices:
--   idx_portfolio_items_featured  → consulta de destaques na home
--   idx_portfolio_items_order     → ordenação
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS: leitura pública; escrita apenas admins
-- =============================================================================
CREATE TABLE public.portfolio_items (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title       TEXT NOT NULL,
    description TEXT,
    category    TEXT,
    image_url   TEXT,
    image_urls  TEXT[],
    featured    BOOLEAN DEFAULT false,
    "order"     NUMERIC DEFAULT 0
);

CREATE TRIGGER trg_portfolio_items_updated_at
    BEFORE UPDATE ON public.portfolio_items
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_portfolio_items_featured ON public.portfolio_items(featured);
CREATE INDEX idx_portfolio_items_order    ON public.portfolio_items("order");
CREATE INDEX idx_portfolio_items_category ON public.portfolio_items(category);

ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "portfolio_items_public_read"
    ON public.portfolio_items FOR SELECT
    USING (true);

CREATE POLICY "portfolio_items_admin_write"
    ON public.portfolio_items FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 3. AVAILABLE_ARTS  (Entity: AvailableArt)
-- =============================================================================
-- Artes disponíveis para reserva.
--
-- Campos:
--   title       TEXT         — Título da arte (obrigatório)
--   description TEXT         — Descrição (opcional)
--   price       NUMERIC(10,2)— Valor em reais (opcional)
--   image_url   TEXT         — URL da imagem (opcional)
--   category    TEXT         — Categoria (opcional)
--   available   BOOLEAN      — Disponível para reserva (padrão true)
--   featured    BOOLEAN      — Destaque na home (padrão false)
--   "order"     NUMERIC      — Ordem (padrão 0)
--
-- Índices:
--   idx_available_arts_available → filtrar disponíveis
--   idx_available_arts_featured  → destaques
--   idx_available_arts_order     → ordenação
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS: leitura pública; escrita apenas admins
-- =============================================================================
CREATE TABLE public.available_arts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title       TEXT NOT NULL,
    description TEXT,
    price       NUMERIC(10,2),
    image_url   TEXT,
    category    TEXT,
    available   BOOLEAN DEFAULT true,
    featured    BOOLEAN DEFAULT false,
    "order"     NUMERIC DEFAULT 0
);

CREATE TRIGGER trg_available_arts_updated_at
    BEFORE UPDATE ON public.available_arts
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_available_arts_available ON public.available_arts(available);
CREATE INDEX idx_available_arts_featured   ON public.available_arts(featured);
CREATE INDEX idx_available_arts_order      ON public.available_arts("order");

ALTER TABLE public.available_arts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "available_arts_public_read"
    ON public.available_arts FOR SELECT
    USING (true);

CREATE POLICY "available_arts_admin_write"
    ON public.available_arts FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 4. SHOP_PRODUCTS  (Entity: ShopProduct)
-- =============================================================================
-- Produtos do ateliê / loja.
--
-- Campos:
--   title       TEXT         — Nome do produto (obrigatório)
--   description TEXT         — Descrição (opcional)
--   price       NUMERIC(10,2)— Valor em reais (opcional)
--   image_url   TEXT         — URL da imagem capa (opcional)
--   image_urls  TEXT[]       — URLs das imagens, até 5 (opcional)
--   category    TEXT         — Categoria (opcional)
--   available   BOOLEAN      — Disponível (padrão true)
--   status      TEXT         — disponivel | indisponivel | sob_encomenda (padrão 'disponivel')
--   "order"     NUMERIC      — Ordem (padrão 0)
--
-- Índices:
--   idx_shop_products_status   → filtrar por status
--   idx_shop_products_category → filtrar por categoria
--   idx_shop_products_order    → ordenação
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS: leitura pública; escrita apenas admins
-- =============================================================================
CREATE TABLE public.shop_products (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title       TEXT NOT NULL,
    description TEXT,
    price       NUMERIC(10,2),
    image_url   TEXT,
    image_urls  TEXT[],
    category    TEXT,
    available   BOOLEAN DEFAULT true,
    status      TEXT DEFAULT 'disponivel' CHECK (status IN ('disponivel', 'indisponivel', 'sob_encomenda')),
    "order"     NUMERIC DEFAULT 0
);

CREATE TRIGGER trg_shop_products_updated_at
    BEFORE UPDATE ON public.shop_products
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_shop_products_status   ON public.shop_products(status);
CREATE INDEX idx_shop_products_category ON public.shop_products(category);
CREATE INDEX idx_shop_products_order    ON public.shop_products("order");

ALTER TABLE public.shop_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "shop_products_public_read"
    ON public.shop_products FOR SELECT
    USING (true);

CREATE POLICY "shop_products_admin_write"
    ON public.shop_products FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 5. CARE_CONTENTS  (Entity: CareContent)
-- =============================================================================
-- Conteúdo de cuidados (pré, pós, direitos, informações).
--
-- Campos:
--   section     TEXT         — pre | pos | direitos | informacoes (obrigatório)
--   title       TEXT         — Título (obrigatório)
--   subtitle    TEXT         — Subtítulo (opcional)
--   content     TEXT         — Conteúdo em texto (opcional)
--   image_url   TEXT         — Imagem opcional (opcional)
--   "order"     NUMERIC      — Ordem (padrão 0)
--
-- Índices:
--   idx_care_contents_section → filtrar por seção
--   idx_care_contents_order   → ordenação dentro da seção
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS: leitura pública; escrita apenas admins
-- =============================================================================
CREATE TABLE public.care_contents (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    section     TEXT NOT NULL CHECK (section IN ('pre', 'pos', 'direitos', 'informacoes')),
    title       TEXT NOT NULL,
    subtitle    TEXT,
    content     TEXT,
    image_url   TEXT,
    "order"     NUMERIC DEFAULT 0
);

CREATE TRIGGER trg_care_contents_updated_at
    BEFORE UPDATE ON public.care_contents
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_care_contents_section ON public.care_contents(section);
CREATE INDEX idx_care_contents_order   ON public.care_contents("order");

ALTER TABLE public.care_contents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "care_contents_public_read"
    ON public.care_contents FOR SELECT
    USING (true);

CREATE POLICY "care_contents_admin_write"
    ON public.care_contents FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 6. TESTIMONIALS  (Entity: Testimonial)
-- =============================================================================
-- Depoimentos de clientes.
--
-- Campos:
--   client_name TEXT         — Nome do cliente (obrigatório)
--   rating      NUMERIC      — Avaliação 1–5 (obrigatório)
--   text        TEXT         — Texto do depoimento (obrigatório)
--   image_urls  TEXT[]       — URLs das imagens, até 5 (opcional)
--   audio_url   TEXT         — URL do áudio (opcional)
--   service     TEXT         — Serviço realizado (opcional)
--   published   BOOLEAN      — Publicado no feed público (padrão false)
--   verified    BOOLEAN      — Cliente verificado (padrão false)
--
-- Índices:
--   idx_testimonials_published → filtrar publicados
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS:
--   SELECT  → público (apenas published = true, OU admin vê tudo)
--   INSERT  → qualquer visitante anônimo pode enviar depoimento
--   UPDATE  → apenas admins (aprovar/rejeitar)
--   DELETE  → apenas admins
-- =============================================================================
CREATE TABLE public.testimonials (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    client_name TEXT NOT NULL,
    rating      NUMERIC NOT NULL CHECK (rating >= 1 AND rating <= 5),
    text        TEXT NOT NULL,
    image_urls  TEXT[],
    audio_url   TEXT,
    service     TEXT,
    published   BOOLEAN DEFAULT false,
    verified    BOOLEAN DEFAULT false
);

CREATE TRIGGER trg_testimonials_updated_at
    BEFORE UPDATE ON public.testimonials
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_testimonials_published ON public.testimonials(published);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Leitura pública: visitantes veem apenas publicados; admins veem tudo
CREATE POLICY "testimonials_public_read"
    ON public.testimonials FOR SELECT
    USING (
        published = true
        OR EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- Inserção: qualquer pessoa pode enviar depoimento (cliente anônimo)
CREATE POLICY "testimonials_public_insert"
    ON public.testimonials FOR INSERT
    WITH CHECK (true);

-- Atualização e exclusão: apenas admins
CREATE POLICY "testimonials_admin_update"
    ON public.testimonials FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

CREATE POLICY "testimonials_admin_delete"
    ON public.testimonials FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 7. INSTITUTION_PAGES  (Entity: InstitutionPage)
-- =============================================================================
-- Páginas institucionais dinâmicas (Sobre Mim, Anamnese, etc.) com blocos.
--
-- Campos:
--   title             TEXT    — Título (obrigatório)
--   slug              TEXT    — Slug único para URL /pagina/:slug (obrigatório)
--   subtitle          TEXT    — Subtítulo (opcional)
--   short_description TEXT    — Descrição curta (opcional)
--   blocks_data       JSONB   — Array de blocos [{title, text, description, image_urls}]
--   cover_image       TEXT    — URL da imagem de capa (opcional)
--   button_text       TEXT    — Texto do botão (opcional)
--   button_url        TEXT    — URL do botão (opcional)
--   button_new_tab    BOOLEAN — Abrir em nova aba (padrão true)
--   status            TEXT    — published | hidden (padrão 'hidden')
--   menu_order        NUMERIC — Ordem no menu (padrão 0)
--
-- Índices:
--   idx_institution_pages_slug   → busca por slug (UNIQUE)
--   idx_institution_pages_status → filtrar publicadas
--   idx_institution_pages_order  → ordenação no menu
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS: leitura pública (apenas published); escrita apenas admins
-- =============================================================================
CREATE TABLE public.institution_pages (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW(),
    created_by       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title            TEXT NOT NULL,
    slug             TEXT NOT NULL,
    subtitle         TEXT,
    short_description TEXT,
    blocks_data      JSONB,
    cover_image      TEXT,
    button_text      TEXT,
    button_url       TEXT,
    button_new_tab   BOOLEAN DEFAULT true,
    status           TEXT DEFAULT 'hidden' CHECK (status IN ('published', 'hidden')),
    menu_order       NUMERIC DEFAULT 0
);

CREATE TRIGGER trg_institution_pages_updated_at
    BEFORE UPDATE ON public.institution_pages
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE UNIQUE INDEX idx_institution_pages_slug   ON public.institution_pages(slug);
CREATE INDEX idx_institution_pages_status        ON public.institution_pages(status);
CREATE INDEX idx_institution_pages_menu_order   ON public.institution_pages(menu_order);

ALTER TABLE public.institution_pages ENABLE ROW LEVEL SECURITY;

-- Leitura pública: visitantes veem apenas published; admins veem tudo
CREATE POLICY "institution_pages_public_read"
    ON public.institution_pages FOR SELECT
    USING (
        status = 'published'
        OR EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

CREATE POLICY "institution_pages_admin_write"
    ON public.institution_pages FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 8. LINK_ITEMS  (Entity: LinkItem)
-- =============================================================================
-- Links de contato (estilo Linktree).
--
-- Campos:
--   title       TEXT    — Título do link (obrigatório)
--   url         TEXT    — URL de destino (obrigatório)
--   description TEXT    — Descrição (opcional)
--   icon        TEXT    — Nome do ícone lucide (opcional)
--   image_url   TEXT    — URL da imagem (opcional)
--   "order"     NUMERIC — Ordem de exibição (padrão 0)
--   visible     BOOLEAN — Visível na página (padrão true)
--
-- Índices:
--   idx_link_items_visible → filtrar visíveis
--   idx_link_items_order    → ordenação
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS: leitura pública; escrita apenas admins
-- =============================================================================
CREATE TABLE public.link_items (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title       TEXT NOT NULL,
    url         TEXT NOT NULL,
    description TEXT,
    icon        TEXT,
    image_url   TEXT,
    "order"     NUMERIC DEFAULT 0,
    visible     BOOLEAN DEFAULT true
);

CREATE TRIGGER trg_link_items_updated_at
    BEFORE UPDATE ON public.link_items
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_link_items_visible ON public.link_items(visible);
CREATE INDEX idx_link_items_order    ON public.link_items("order");

ALTER TABLE public.link_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "link_items_public_read"
    ON public.link_items FOR SELECT
    USING (true);

CREATE POLICY "link_items_admin_write"
    ON public.link_items FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- 9. ANAMNESES  (Entity: Anamnese)
-- =============================================================================
-- Formulários de anamnese preenchidos por clientes.
--
-- Campos (todos TEXT, exceto booleanos e status):
--   nome                     TEXT     — (obrigatório)
--   data_nascimento          TEXT
--   endereco                 TEXT
--   telefone                 TEXT     — (obrigatório)
--   email                    TEXT
--   rg                       TEXT
--   tratamento_medico        TEXT
--   tratamento_especifique   TEXT
--   alergia                  TEXT
--   alergia_especifique      TEXT
--   cirurgia_recente         TEXT
--   cirurgia_especifique     TEXT
--   diabetes                 TEXT
--   diabetes_tipo            TEXT
--   diabetes_controlada     TEXT
--   gestante                TEXT
--   gestante_semanas        TEXT
--   anemia                  TEXT
--   hipo_hipertensao        TEXT
--   queloide                TEXT
--   vitiligo                TEXT
--   marcapasso              TEXT
--   cardiopatia             TEXT
--   convulsao_epilepsia     TEXT
--   convulsao_especifique   TEXT
--   uso_medicamento         TEXT
--   medicamento_qual        TEXT
--   disturbio_circulatorio  TEXT
--   hemofilia               TEXT
--   drogas_alcool           TEXT
--   hepatite                TEXT
--   problemas_pele          TEXT
--   pele_especifique        TEXT
--   fumante                 TEXT
--   pele_bronzeada          TEXT
--   tipo_sanguineo          TEXT
--   depressao_ansiedade     TEXT
--   alimentou_24h           TEXT
--   outro_problema          TEXT
--   aceita_termos_pre       BOOLEAN
--   aceita_termos_pos       BOOLEAN
--   autoriza_imagem         BOOLEAN
--   assinatura_url          TEXT
--   local_tatuagem          TEXT
--   tipo_tatuagem           TEXT
--   status                  TEXT     — pendente | revisada (padrão 'pendente')
--
-- Índices:
--   idx_anamneses_status → filtrar pendentes/revisadas
--   idx_anamneses_created → ordenação por data
--
-- Chaves estrangeiras:
--   created_by → auth.users(id) ON DELETE SET NULL
--
-- RLS:
--   INSERT  → qualquer pessoa pode preencher anamnese
--   SELECT  → apenas admins (dados sensíveis)
--   UPDATE  → apenas admins (revisar)
--   DELETE  → apenas admins
-- =============================================================================
CREATE TABLE public.anamneses (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at                TIMESTAMPTZ DEFAULT NOW(),
    updated_at                TIMESTAMPTZ DEFAULT NOW(),
    created_by                UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    nome                      TEXT NOT NULL,
    data_nascimento           TEXT,
    endereco                  TEXT,
    telefone                  TEXT NOT NULL,
    email                     TEXT,
    rg                        TEXT,
    tratamento_medico         TEXT,
    tratamento_especifique    TEXT,
    alergia                   TEXT,
    alergia_especifique       TEXT,
    cirurgia_recente          TEXT,
    cirurgia_especifique      TEXT,
    diabetes                  TEXT,
    diabetes_tipo             TEXT,
    diabetes_controlada       TEXT,
    gestante                  TEXT,
    gestante_semanas          TEXT,
    anemia                    TEXT,
    hipo_hipertensao          TEXT,
    queloide                  TEXT,
    vitiligo                  TEXT,
    marcapasso                TEXT,
    cardiopatia               TEXT,
    convulsao_epilepsia       TEXT,
    convulsao_especifique     TEXT,
    uso_medicamento           TEXT,
    medicamento_qual          TEXT,
    disturbio_circulatorio    TEXT,
    hemofilia                 TEXT,
    drogas_alcool             TEXT,
    hepatite                  TEXT,
    problemas_pele             TEXT,
    pele_especifique          TEXT,
    fumante                   TEXT,
    pele_bronzeada            TEXT,
    tipo_sanguineo            TEXT,
    depressao_ansiedade       TEXT,
    alimentou_24h             TEXT,
    outro_problema            TEXT,
    aceita_termos_pre         BOOLEAN,
    aceita_termos_pos         BOOLEAN,
    autoriza_imagem           BOOLEAN,
    assinatura_url            TEXT,
    local_tatuagem            TEXT,
    tipo_tatuagem             TEXT,
    status                    TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'revisada'))
);

CREATE TRIGGER trg_anamneses_updated_at
    BEFORE UPDATE ON public.anamneses
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_anamneses_status  ON public.anamneses(status);
CREATE INDEX idx_anamneses_created ON public.anamneses(created_at DESC);

ALTER TABLE public.anamneses ENABLE ROW LEVEL SECURITY;

-- Inserção: qualquer pessoa pode preencher anamnese (cliente anônimo)
CREATE POLICY "anamneses_public_insert"
    ON public.anamneses FOR INSERT
    WITH CHECK (true);

-- Leitura, atualização e exclusão: apenas admins (dados sensíveis)
CREATE POLICY "anamneses_admin_read"
    ON public.anamneses FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

CREATE POLICY "anamneses_admin_update"
    ON public.anamneses FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

CREATE POLICY "anamneses_admin_delete"
    ON public.anamneses FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =============================================================================
-- STORAGE BUCKETS
-- =============================================================================
-- Criar os seguintes buckets no painel do Supabase (SQL ou Dashboard):
--
-- Bucket único recomendado: "media" (público)
--   - Armazena: profile_photo, portfolio images, available arts images,
--     shop product images, care content images, testimonials images/audio,
--     institution page cover/blocks images, link images, anamnese assinatura.
--
-- Alternativamente, buckets separados por contexto:
--   1. "profile"     — foto de perfil da artista
--   2. "portfolio"   — imagens do portfólio
--   3. "available"   — imagens de artes disponíveis
--   4. "shop"        — imagens de produtos da loja
--   5. "care"        — imagens de cuidados
--   6. "testimonials"— imagens e áudios de depoimentos
--   7. "pages"       — imagens de capa e blocos de páginas institucionais
--   8. "anamnese"    — assinaturas das anamneses
--
-- SQL para criar bucket "media" (público):
-- =============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Política de Storage: leitura pública; upload apenas admins
CREATE POLICY "media_public_read"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'media');

CREATE POLICY "media_admin_upload"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'media'
        AND EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

CREATE POLICY "media_admin_update"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'media'
        AND EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

CREATE POLICY "media_admin_delete"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'media'
        AND EXISTS (
            SELECT 1 FROM public.user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- Exceção: depoimentos e anamneses são enviados por clientes anônimos,
-- que precisam fazer upload de imagens/áudio/assinatura.
-- Se usar bucket único "media", adicionar política pública de insert:
CREATE POLICY "media_public_upload_testimonials"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'media'
    );

-- Ou, se preferir isolar uploads públicos em bucket separado:
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('public-uploads', 'public-uploads', true)
-- ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- FIM DO SCHEMA
-- =============================================================================
-- Resumo:
--   9 tabelas de negócio + 1 tabela de perfil (user_profiles)
--   1 função utilitária (handle_updated_at)
--   1 trigger de auth (handle_new_user)
--   1 bucket de storage (media)
--   RLS habilitada em todas as tabelas
--   Políticas alinhadas com as RLS das entidades originais do Base44
-- =============================================================================
