const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# DATA_MAPPING.md — Mapeamento Completo de Dados (Base44 → Supabase)

> **Objetivo:** Este documento permite que qualquer desenvolvedor recrie o banco de dados completo no Supabase apenas lendo-o, sem precisar acessar o projeto db.
>
> **Data de referência:** 2026-07-07
> **Total de entidades:** 9 (negócio) + 1 (perfil de usuário)

---

## Índice

1. [Convenções Gerais](#convenções-gerais)
2. [Entidades](#entidades)
   - [1. SiteSettings → site_settings](#1-sitesettings--site_settings)
   - [2. PortfolioItem → portfolio_items](#2-portfolioitem--portfolio_items)
   - [3. AvailableArt → available_arts](#3-availableart--available_arts)
   - [4. ShopProduct → shop_products](#4-shopproduct--shop_products)
   - [5. CareContent → care_contents](#5-carecontent--care_contents)
   - [6. Testimonial → testimonials](#6-testimonial--testimonials)
   - [7. InstitutionPage → institution_pages](#7-institutionpage--institution_pages)
   - [8. LinkItem → link_items](#8-linkitem--link_items)
   - [9. Anamnese → anamneses](#9-anamnese--anamneses)
   - [10. User → user_profiles](#10-user--user_profiles)
3. [Storage Buckets](#storage-buckets)
4. [Uploads e Imagens](#uploads-e-imagens)
5. [Áudios](#áudios)
6. [Páginas Institucionais](#páginas-institucionais)
7. [Links](#links)
8. [Configurações](#configurações)
9. [Assets](#assets)
10. [RLS — Resumo](#rls--resumo)

---

## Convenções Gerais

Todas as tabelas seguem estes padrões:

| Campo | Tipo SQL | Descrição |
|---|---|---|
| `id` | `UUID PRIMARY KEY DEFAULT gen_random_uuid()` | Identificador único |
| `created_at` | `TIMESTAMPTZ DEFAULT NOW()` | Data de criação |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Data de atualização (auto via trigger) |
| `created_by` | `UUID REFERENCES auth.users(id) ON DELETE SET NULL` | Usuário que criou o registro |

- **Extensões necessárias:** `uuid-ossp`, `pgcrypto`
- **Função utilitária:** `handle_updated_at()` — atualiza `updated_at` automaticamente em cada UPDATE
- **Trigger:** Aplicado em todas as tabelas para chamar `handle_updated_at()`

---

## Entidades

---

### 1. SiteSettings → `site_settings`

**Finalidade:** Configurações globais do site — perfil da artista, bio, links de contato. Deve conter apenas **1 registro** (singleton).

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `profile_photo` | TEXT | Não | NULL | URL da foto de perfil |
| `artist_name` | TEXT | Sim | — | Nome da artista |
| `bio` | TEXT | Não | NULL | Texto de apresentação/biografia |
| `instagram_url` | TEXT | Não | NULL | Link do Instagram |
| `whatsapp_number` | TEXT | Não | NULL | Número do WhatsApp (com DDI) |

**Exemplo de registro:**
```json
{
  "id": "a1b2c3d4-...",
  "artist_name": "Maria Tattoo",
  "bio": "Tatuadora há 8 anos, especializada em fineline e ornamental.",
  "profile_photo": "https://seu-projeto.supabase.co/storage/v1/object/public/media/profile/foto.jpg",
  "instagram_url": "https://instagram.com/mariatattoo",
  "whatsapp_number": "5511999999999",
  "created_at": "2026-01-15T10:00:00Z",
  "updated_at": "2026-07-01T12:00:00Z"
}
```

**Observações importantes:**
- Tabela **singleton**: mantenha apenas 1 registro. O `id` pode ser fixo e hardcoded na aplicação.
- `whatsapp_number` deve incluir DDI + DDD (ex: `5511999999999`), sem `+` ou espaços.
- `profile_photo` e demais URLs de imagem apontam para o bucket `media` do Storage.

---

### 2. PortfolioItem → `portfolio_items`

**Finalidade:** Trabalhos/tatuagens do portfólio exibidos na galeria pública.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `title` | TEXT | Sim | — | Título do trabalho |
| `description` | TEXT | Não | NULL | Descrição |
| `category` | TEXT | Não | NULL | Categoria/tema (ex: "fineline", "ornamental") |
| `image_url` | TEXT | Não | NULL | URL da imagem capa |
| `image_urls` | TEXT[] | Não | NULL | URLs das imagens adicionais (até 5) |
| `featured` | BOOLEAN | Não | `false` | Destaque na home |
| `"order"` | NUMERIC | Não | `0` | Ordem de exibição |

**Exemplo de registro:**
```json
{
  "id": "b2c3d4e5-...",
  "title": "Flor de Lótus",
  "description": "Fineline no antebraço, sessão única.",
  "category": "fineline",
  "image_url": "https://...supabase.co/.../media/portfolio/lotus-1.jpg",
  "image_urls": [
    "https://...supabase.co/.../media/portfolio/lotus-1.jpg",
    "https://...supabase.co/.../media/portfolio/lotus-2.jpg"
  ],
  "featured": true,
  "order": 1
}
```

**Observações importantes:**
- `image_urls` é um **array** de TEXT — suporta até 5 URLs.
- `image_url` é a capa usada em previews/listagens; `image_urls` é o carrossel na página de detalhe.
- `category` é texto livre (não há enum fixo) — usado para filtragem dinâmica.
- `"order"` está entre aspas por ser palavra reservada do PostgreSQL.
- **Índices recomendados:** `featured`, `"order"`, `category`.

---

### 3. AvailableArt → `available_arts`

**Finalidade:** Artes/flash disponíveis para reserva.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `title` | TEXT | Sim | — | Título da arte |
| `description` | TEXT | Não | NULL | Descrição |
| `price` | NUMERIC(10,2) | Não | NULL | Valor em reais |
| `image_url` | TEXT | Não | NULL | URL da imagem |
| `category` | TEXT | Não | NULL | Categoria |
| `available` | BOOLEAN | Não | `true` | Disponível para reserva |
| `featured` | BOOLEAN | Não | `false` | Destaque na home |
| `"order"` | NUMERIC | Não | `0` | Ordem |

**Exemplo de registro:**
```json
{
  "id": "c3d4e5f6-...",
  "title": "Borboleta Monocromática",
  "description": "Flash disponível para reserva — 10cm",
  "price": 350.00,
  "image_url": "https://...supabase.co/.../media/available/borboleta.jpg",
  "category": "flash",
  "available": true,
  "featured": false,
  "order": 3
}
```

**Observações importantes:**
- Diferente de `shop_products`, esta tabela **não possui** `status` nem `image_urls` (apenas `image_url`).
- `price` em reais (BRL), sem formatação: `350.00`, não `R$ 350,00`.
- **Índices recomendados:** `available`, `featured`, `"order"`.

---

### 4. ShopProduct → `shop_products`

**Finalidade:** Produtos do ateliê/loja (peças autorais físicas ou digitais).

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `title` | TEXT | Sim | — | Nome do produto |
| `description` | TEXT | Não | NULL | Descrição |
| `price` | NUMERIC(10,2) | Não | NULL | Valor em reais |
| `image_url` | TEXT | Não | NULL | URL da imagem capa |
| `image_urls` | TEXT[] | Não | NULL | URLs das imagens (até 5) |
| `category` | TEXT | Não | NULL | Categoria |
| `available` | BOOLEAN | Não | `true` | Disponível |
| `status` | TEXT | Não | `'disponivel'` | `disponivel` \| `indisponivel` \| `sob_encomenda` |
| `"order"` | NUMERIC | Não | `0` | Ordem |

**Exemplo de registro:**
```json
{
  "id": "d4e5f6g7-...",
  "title": "Pôster A3 — Serpente",
  "description": "Pôster impresso em papel couché 250g.",
  "price": 45.00,
  "image_url": "https://...supabase.co/.../media/shop/poster-1.jpg",
  "image_urls": [
    "https://...supabase.co/.../media/shop/poster-1.jpg",
    "https://...supabase.co/.../media/shop/poster-2.jpg"
  ],
  "category": "pôsteres",
  "available": true,
  "status": "disponivel",
  "order": 2
}
```

**Observações importantes:**
- `status` tem **CHECK constraint**: `disponivel`, `indisponivel`, `sob_encomenda`.
- `available` (booleano) e `status` (texto) coexistem — `available` pode ser derivado de `status` ou usado de forma independente conforme lógica de UI.
- **Índices recomendados:** `status`, `category`, `"order"`.

---

### 5. CareContent → `care_contents`

**Finalidade:** Conteúdo de cuidados pré/pós tatuagem, direitos e informações.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `section` | TEXT | Sim | — | `pre` \| `pos` \| `direitos` \| `informacoes` |
| `title` | TEXT | Sim | — | Título |
| `subtitle` | TEXT | Não | NULL | Subtítulo |
| `content` | TEXT | Não | NULL | Conteúdo em texto |
| `image_url` | TEXT | Não | NULL | Imagem opcional |
| `"order"` | NUMERIC | Não | `0` | Ordem dentro da seção |

**Exemplo de registro:**
```json
{
  "id": "e5f6g7h8-...",
  "section": "pos",
  "title": "Primeiros 7 dias",
  "subtitle": "Cuidados essenciais",
  "content": "Lave com sabão neutro 3x ao dia. Aplique pomada...",
  "image_url": "https://...supabase.co/.../media/care/pos-tatuagem.jpg",
  "order": 1
}
```

**Observações importantes:**
- `section` tem **CHECK constraint**: `pre`, `pos`, `direitos`, `informacoes`.
- A aplicação agrupa e renderiza por `section`, ordenando por `"order"`.
- **Índices recomendados:** `section`, `"order"`.

---

### 6. Testimonial → `testimonials`

**Finalidade:** Depoimentos de clientes. Podem ser enviados por visitantes anônimos e moderados por admins.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users (se logado) |
| `client_name` | TEXT | Sim | — | Nome do cliente |
| `rating` | NUMERIC | Sim | — | Avaliação 1 a 5 |
| `text` | TEXT | Sim | — | Texto do depoimento |
| `image_urls` | TEXT[] | Não | NULL | URLs das imagens (até 5) |
| `audio_url` | TEXT | Não | NULL | URL do áudio do depoimento |
| `service` | TEXT | Não | NULL | Serviço realizado |
| `published` | BOOLEAN | Não | `false` | Publicado no feed público |
| `verified` | BOOLEAN | Não | `false` | Cliente verificado |

**Exemplo de registro:**
```json
{
  "id": "f6g7h8i9-...",
  "client_name": "João Silva",
  "rating": 5,
  "text": "Trabalho impecável! Super atenciosa e profissional.",
  "image_urls": ["https://...supabase.co/.../media/testimonials/tat-joao.jpg"],
  "audio_url": "https://...supabase.co/.../media/testimonials/audio-joao.mp3",
  "service": "Tatuagem fineline — 8cm",
  "published": true,
  "verified": true
}
```

**Observações importantes:**
- `rating` tem **CHECK constraint**: entre 1 e 5.
- **RLS especial:** INSERT é público (qualquer visitante pode enviar); SELECT público apenas para `published = true` (admins veem tudo); UPDATE/DELETE apenas admins.
- Imagens e áudios são feitos por **upload anônimo** — ver seção [Uploads](#uploads-e-imagens).
- **Índices recomendados:** `published`.

---

### 7. InstitutionPage → `institution_pages`

**Finalidade:** Páginas institucionais dinâmicas (Sobre Mim, Anamnese, etc.) com blocos editáveis de conteúdo.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `title` | TEXT | Sim | — | Título da página |
| `slug` | TEXT | Sim | — | Slug único para URL (`/pagina/:slug`) |
| `subtitle` | TEXT | Não | NULL | Subtítulo |
| `short_description` | TEXT | Não | NULL | Descrição curta abaixo do título |
| `blocks_data` | JSONB | Não | NULL | Array de blocos |
| `cover_image` | TEXT | Não | NULL | URL da imagem de capa |
| `button_text` | TEXT | Não | NULL | Texto do botão personalizado |
| `button_url` | TEXT | Não | NULL | URL do botão personalizado |
| `button_new_tab` | BOOLEAN | Não | `true` | Abrir botão em nova aba |
| `status` | TEXT | Não | `'hidden'` | `published` \| `hidden` |
| `menu_order` | NUMERIC | Não | `0` | Ordem no menu |

**Estrutura de `blocks_data` (JSONB):**
```json
[
  {
    "id": "block-uuid-1",
    "title": "Minha história",
    "text": "Comecei a tatuar em 2018...",
    "description": "Bloco sobre trajetória",
    "image_urls": [
      "https://...supabase.co/.../media/pages/sobre-1.jpg"
    ]
  },
  {
    "id": "block-uuid-2",
    "title": "Especialidades",
    "text": "Fineline, ornamental, blackwork...",
    "description": null,
    "image_urls": []
  }
]
```

**Exemplo de registro completo:**
```json
{
  "id": "g7h8i9j0-...",
  "title": "Sobre Mim",
  "slug": "sobre-mim",
  "subtitle": "Conheça minha trajetória",
  "short_description": "Tatuadora e artista visual baseada em São Paulo.",
  "blocks_data": "[{\"id\":\"block-1\",\"title\":\"Minha história\",\"text\":\"Comecei em 2018...\",\"image_urls\":[]}]",
  "cover_image": "https://...supabase.co/.../media/pages/sobre-cover.jpg",
  "button_text": "Ver portfolio",
  "button_url": "/portfolio",
  "button_new_tab": false,
  "status": "published",
  "menu_order": 1
}
```

**Observações importantes:**
- `blocks_data` é **JSONB** — armazena um array de objetos (blocos). Cada bloco tem: `id`, `title`, `text`, `description`, `image_urls`.
- ⚠️ **No código atual (Base44),** `blocks_data` é armazenado como **string JSON serializada** (TEXT). Ao migrar para Supabase, use **JSONB nativo** e simplifique o `institutionPageService.js` para não serializar/desserializar manualmente — o PostgreSQL já trata o JSON.
- `slug` deve ser **único** (UNIQUE INDEX).
- `status` tem **CHECK constraint**: `published`, `hidden`.
- **RLS especial:** SELECT público apenas para `status = 'published'`; admins veem todas.
- **Índices recomendados:** `slug` (UNIQUE), `status`, `menu_order`.

---

### 8. LinkItem → `link_items`

**Finalidade:** Links de contato/redes sociais exibidos na página "Contatos" (estilo Linktree).

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `title` | TEXT | Sim | — | Título do link |
| `url` | TEXT | Sim | — | URL de destino |
| `description` | TEXT | Não | NULL | Descrição |
| `icon` | TEXT | Não | NULL | Nome do ícone lucide-react (ex: "Instagram") |
| `image_url` | TEXT | Não | NULL | URL da imagem (opcional) |
| `"order"` | NUMERIC | Não | `0` | Ordem de exibição |
| `visible` | BOOLEAN | Não | `true` | Visível na página |

**Exemplo de registro:**
```json
{
  "id": "h8i9j0k1-...",
  "title": "Instagram",
  "url": "https://instagram.com/mariatattoo",
  "description": "Veja meus trabalhos no Instagram",
  "icon": "Instagram",
  "image_url": null,
  "order": 1,
  "visible": true
}
```

**Observações importantes:**
- `icon` armazena o **nome do ícone lucide-react** (ex: `"Instagram"`, `"MessageCircle"`, `"Mail"`). O componente `DynamicIcon.jsx` mapeia este string para o componente React correspondente.
- Se `icon` for NULL, a aplicação pode renderizar um fallback (ex: imagem ou ícone padrão).
- **Índices recomendados:** `visible`, `"order"`.

---

### 9. Anamnese → `anamneses`

**Finalidade:** Formulários de anamnese preenchidos por clientes antes de sessões de tatuagem. Contém dados sensíveis de saúde.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | `gen_random_uuid()` | PK |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `created_by` | UUID | Não | NULL | FK → auth.users |
| `nome` | TEXT | Sim | — | Nome completo |
| `data_nascimento` | TEXT | Não | NULL | Data de nascimento |
| `endereco` | TEXT | Não | NULL | Endereço |
| `telefone` | TEXT | Sim | — | Telefone de contato |
| `email` | TEXT | Não | NULL | Email |
| `rg` | TEXT | Não | NULL | RG |
| `tratamento_medico` | TEXT | Não | NULL | "sim"/"nao" |
| `tratamento_especifique` | TEXT | Não | NULL | Especificação do tratamento |
| `alergia` | TEXT | Não | NULL | "sim"/"nao" |
| `alergia_especifique` | TEXT | Não | NULL | Especificação da alergia |
| `cirurgia_recente` | TEXT | Não | NULL | "sim"/"nao" |
| `cirurgia_especifique` | TEXT | Não | NULL | Especificação da cirurgia |
| `diabetes` | TEXT | Não | NULL | "sim"/"nao" |
| `diabetes_tipo` | TEXT | Não | NULL | Tipo de diabetes |
| `diabetes_controlada` | TEXT | Não | NULL | "sim"/"nao" |
| `gestante` | TEXT | Não | NULL | "sim"/"nao" |
| `gestante_semanas` | TEXT | Não | NULL | Semanas de gestação |
| `anemia` | TEXT | Não | NULL | "sim"/"nao" |
| `hipo_hipertensao` | TEXT | Não | NULL | "sim"/"nao" |
| `queloide` | TEXT | Não | NULL | "sim"/"nao" |
| `vitiligo` | TEXT | Não | NULL | "sim"/"nao" |
| `marcapasso` | TEXT | Não | NULL | "sim"/"nao" |
| `cardiopatia` | TEXT | Não | NULL | "sim"/"nao" |
| `convulsao_epilepsia` | TEXT | Não | NULL | "sim"/"nao" |
| `convulsao_especifique` | TEXT | Não | NULL | Especificação |
| `uso_medicamento` | TEXT | Não | NULL | "sim"/"nao" |
| `medicamento_qual` | TEXT | Não | NULL | Qual medicamento |
| `disturbio_circulatorio` | TEXT | Não | NULL | "sim"/"nao" |
| `hemofilia` | TEXT | Não | NULL | "sim"/"nao" |
| `drogas_alcool` | TEXT | Não | NULL | "sim"/"nao" |
| `hepatite` | TEXT | Não | NULL | "sim"/"nao" |
| `problemas_pele` | TEXT | Não | NULL | "sim"/"nao" |
| `pele_especifique` | TEXT | Não | NULL | Especificação |
| `fumante` | TEXT | Não | NULL | "sim"/"nao" |
| `pele_bronzeada` | TEXT | Não | NULL | "sim"/"nao" |
| `tipo_sanguineo` | TEXT | Não | NULL | Tipo sanguíneo |
| `depressao_ansiedade` | TEXT | Não | NULL | "sim"/"nao" |
| `alimentou_24h` | TEXT | Não | NULL | "sim"/"nao" |
| `outro_problema` | TEXT | Não | NULL | Outro problema relevante |
| `aceita_termos_pre` | BOOLEAN | Não | NULL | Aceitou cuidados pré |
| `aceita_termos_pos` | BOOLEAN | Não | NULL | Aceitou cuidados pós |
| `autoriza_imagem` | BOOLEAN | Não | NULL | Autoriza uso de imagem |
| `assinatura_url` | TEXT | Não | NULL | URL da assinatura (imagem) |
| `local_tatuagem` | TEXT | Não | NULL | Local no corpo |
| `tipo_tatuagem` | TEXT | Não | NULL | Tipo de tatuagem |
| `status` | TEXT | Não | `'pendente'` | `pendente` \| `revisada` |

**Exemplo de registro (parcial):**
```json
{
  "id": "i9j0k1l2-...",
  "nome": "Ana Oliveira",
  "telefone": "11988887777",
  "email": "ana@email.com",
  "data_nascimento": "1995-03-15",
  "tipo_sanguineo": "O+",
  "alergia": "sim",
  "alergia_especifique": "Penicilina",
  "diabetes": "nao",
  "gestante": "nao",
  "aceita_termos_pre": true,
  "aceita_termos_pos": true,
  "autoriza_imagem": true,
  "assinatura_url": "https://...supabase.co/.../media/anamnese/assinatura-i9j0.png",
  "local_tatuagem": "Antebraço direito",
  "tipo_tatuagem": "Fineline",
  "status": "pendente"
}
```

**Observações importantes:**
- **Campos de saúde** (`tratamento_medico`, `alergia`, `diabetes`, etc.) são TEXT com valores `"sim"` ou `"nao"` — não booleanos. Isto replica o comportamento do formulário HTML original.
- ⚠️ **Dados sensíveis (LGPD):** esta tabela contém informações de saúde. A RLS deve restringir SELECT apenas a admins.
- `assinatura_url` aponta para uma imagem PNG da assinatura desenhada (upload anônimo).
- `status` tem **CHECK constraint**: `pendente`, `revisada`.
- **RLS especial:** INSERT público (qualquer pessoa pode preencher); SELECT/UPDATE/DELETE apenas admins.
- **Índices recomendados:** `status`, `created_at DESC`.

---

### 10. User → `user_profiles`

**Finalidade:** Replica a entidade User do Base44, adicionando o campo `role` (`admin` ou `user`) ao `auth.users` nativo do Supabase.

| Campo | Tipo SQL | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | UUID | Sim | — | PK, FK → auth.users(id) ON DELETE CASCADE |
| `created_at` | TIMESTAMPTZ | Sim | `NOW()` | Criação |
| `updated_at` | TIMESTAMPTZ | Sim | `NOW()` | Atualização |
| `full_name` | TEXT | Não | NULL | Nome completo |
| `email` | TEXT | Não | NULL | Email |
| `role` | TEXT | Não | `'user'` | `admin` \| `user` |

**Exemplo de registro:**
```json
{
  "id": "j0k1l2m3-...",
  "full_name": "Maria Tattoo",
  "email": "maria@email.com",
  "role": "admin",
  "created_at": "2026-01-01T00:00:00Z"
}
```

**Observações importantes:**
- `id` referencia `auth.users(id)` — quando um usuário se registra no Supabase Auth, um trigger cria automaticamente um registro aqui.
- `role` é referenciada por **todas as políticas RLS** das outras tabelas para verificar se o usuário é admin.
- **Trigger `handle_new_user()`:** executa após INSERT em `auth.users`, criando o perfil com `role = 'user'` automaticamente.
- Para tornar um usuário admin, faça UPDATE manual: `UPDATE user_profiles SET role = 'admin' WHERE email = 'maria@email.com'`.
- **RLS:** usuários veem apenas o próprio perfil; admins veem todos e podem atualizar roles.

---

## Storage Buckets

Recomenda-se **1 bucket único público** chamado `media` para todos os arquivos do projeto:

| Bucket | Nome | Público | Conteúdo |
|---|---|---|---|
| 1 | `media` | Sim | Todas as imagens e áudios do projeto |

**Estrutura de pastas sugerida dentro do bucket `media`:**

```
media/
├── profile/           # Foto de perfil da artista
├── portfolio/         # Imagens do portfólio
├── available/         # Imagens de artes disponíveis
├── shop/              # Imagens de produtos da loja
├── care/              # Imagens de cuidados
├── testimonials/     # Imagens e áudios de depoimentos
├── pages/             # Capas e imagens de blocos de páginas institucionais
├── anamnese/          # Assinaturas das anamneses
└── links/             # Imagens dos links (opcional)
```

### Políticas de Storage (RLS)

| Operação | Quem pode | Condição |
|---|---|---|
| SELECT (leitura) | Qualquer visitante | `bucket_id = 'media'` |
| INSERT (upload) | Admins | `bucket_id = 'media' AND user is admin` |
| INSERT (upload) | Visitantes anônimos | `bucket_id = 'media'` — **apenas para depoimentos e anamneses** |
| UPDATE | Admins | `bucket_id = 'media' AND user is admin` |
| DELETE | Admins | `bucket_id = 'media' AND user is admin` |

> ⚠️ **Atenção:** uploads anônimos (depoimentos e anamneses) abrem o bucket para INSERT público. Se houver preocupação com segurança, crie um bucket separado `public-uploads` apenas para esses casos e mantenha `media` restrito a admins.

---

## Uploads e Imagens

### Fluxo de upload (atual no projeto)

O projeto já utiliza `src/lib/supabaseUpload.js` + `src/lib/compressImage.js` para uploads diretos ao Supabase:

1. Usuário seleciona imagem
2. `compressImage.js` comprime com Canvas API (reduz tamanho antes do upload)
3. `supabaseUpload.js` envia para o bucket `media`
4. Retorna a URL pública
5. A URL é salva no campo correspondente da entidade (`image_url`, `image_urls`, etc.)

### Campos que armazenam URLs de imagens

| Entidade | Campo(s) | Tipo | Quem faz upload |
|---|---|---|---|
| SiteSettings | `profile_photo` | TEXT | Admin |
| PortfolioItem | `image_url`, `image_urls` | TEXT, TEXT[] | Admin |
| AvailableArt | `image_url` | TEXT | Admin |
| ShopProduct | `image_url`, `image_urls` | TEXT, TEXT[] | Admin |
| CareContent | `image_url` | TEXT | Admin |
| Testimonial | `image_urls` | TEXT[] | **Visitante anônimo** |
| InstitutionPage | `cover_image`, `blocks_data[].image_urls` | TEXT, JSONB | Admin |
| LinkItem | `image_url` | TEXT | Admin |
| Anamnese | `assinatura_url` | TEXT | **Visitante anônimo** |

### Componentes de upload no projeto

| Componente | Arquivo | Uso |
|---|---|---|
| `ImageUpload` | `src/components/admin/ImageUpload.jsx` | Upload único (admin) |
| `MultiImageUpload` | `src/components/testimonials/MultiImageUpload.jsx` | Upload múltiplo (testimonials) |
| `compressImage` | `src/lib/compressImage.js` | Compressão de imagens |
| `supabaseUpload` | `src/lib/supabaseUpload.js` | Envio ao Supabase Storage |

---

## Áudios

Apenas uma entidade utiliza áudio:

| Entidade | Campo | Tipo | Quem faz upload |
|---|---|---|---|
| Testimonial | `audio_url` | TEXT | **Visitante anônimo** |

- O áudio é gravado/enviado pelo formulário de depoimentos (`TestimonialForm.jsx`).
- O upload vai para `media/testimonials/` no bucket `media`.
- Formatos suportados: `.mp3`, `.wav`, `.ogg`, `.webm`, `.m4a`.
- A URL pública é salva no campo `audio_url` do registro.

---

## Páginas Institucionais

A entidade `InstitutionPage` (tabela `institution_pages`) é um CMS interno que permite criar páginas dinâmicas sem código.

### Estrutura

- Cada registro é uma página completa identificada por um `slug` único.
- A URL pública é `/pagina/:slug` (ex: `/pagina/sobre-mim`).
- O conteúdo é composto por **blocos editáveis** armazenados em `blocks_data` (JSONB).

### Bloco (unidade de conteúdo)

Cada bloco no array `blocks_data` tem:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Identificador único do bloco |
| `title` | string | Título do bloco |
| `text` | string | Texto principal (suporta quebras de linha) |
| `description` | string\|null | Descrição adicional |
| `image_urls` | string[] | URLs de imagens do bloco (até 5) |

### Editor (admin)

- O admin cria/edita páginas em `/admin/paginas` e `/admin/paginas/:id`.
- O componente `PaginaBlockEditor.jsx` permite adicionar, remover e reordenar blocos.
- O componente `BlockRenderer.jsx` renderiza cada bloco na página pública.
- O componente `DynamicIcon.jsx` mapeia nomes de ícones para componentes lucide-react.

### Navegação

- Páginas com `status = 'published'` aparecem automaticamente no menu de navegação.
- A ordem é definida por `menu_order`.

---

## Links

A entidade `LinkItem` (tabela `link_items`) gerencia a página "Contatos" (estilo Linktree).

### Estrutura

- Cada registro é um link com título, URL, ícone e ordem.
- Renderizados na página `/contatos`.
- Gerenciados pelo admin em `/admin/contatos`.

### Ícones

- O campo `icon` armazena o nome do ícone lucide-react (ex: `"Instagram"`, `"MessageCircle"`).
- O componente `DynamicIcon.jsx` mapeia o nome string para o componente React correspondente.
- Se o ícone não existir ou for NULL, um fallback é renderizado.

---

## Configurações

A entidade `SiteSettings` (tabela `site_settings`) é a única fonte de verdade para configurações globais.

### Campos gerenciados

| Campo | Uso na aplicação |
|---|---|
| `artist_name` | Exibido no header, hero e footer |
| `bio` | Texto de apresentação na home |
| `profile_photo` | Foto de perfil no hero e sobre |
| `instagram_url` | Link no footer e página de contatos |
| `whatsapp_number` | Botão flutuante de WhatsApp e links de compra |

### Painel admin

- Gerenciado em `/admin/configuracoes` (`AdminSettings.jsx`).
- Deve conter **apenas 1 registro** — a aplicação faz `SELECT * LIMIT 1` ou busca por um ID fixo.

---

## Assets

### Assets estáticos (não-banco)

Estes arquivos estão em `public/` e **não** no Supabase Storage:

| Asset | Localização | Uso |
|---|---|---|
| Imagens estáticas | `public/images/` | Logos, padrões, imagens de fallback |
| Favicon | Referenciado em `index.html` | Ícone do navegador |
| Manifest | `public/manifest.json` (⚠️ verificar) | PWA manifest |

### Configuração centralizada

| Arquivo | Conteúdo |
|---|---|
| `src/config/assets.js` | URLs e caminhos de todas as imagens estáticas |
| `src/config/appConfig.js` | Configurações gerais da aplicação |
| `.env` (ou `.env.example`) | Variáveis de ambiente: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_BUCKET` |

### URLs de imagem

- **Imagens estáticas** (logos, fallbacks): caminhos relativos em `public/images/` → acessíveis via `/images/arquivo.jpg`.
- **Imagens dinâmicas** (uploads): URLs públicas do Supabase Storage → `https://[projeto].supabase.co/storage/v1/object/public/media/[pasta]/[arquivo]`.

---

## RLS — Resumo

| Tabela | SELECT (leitura) | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `site_settings` | Público | Admin | Admin | Admin |
| `portfolio_items` | Público | Admin | Admin | Admin |
| `available_arts` | Público | Admin | Admin | Admin |
| `shop_products` | Público | Admin | Admin | Admin |
| `care_contents` | Público | Admin | Admin | Admin |
| `testimonials` | Público (só `published=true`) | **Público** | Admin | Admin |
| `institution_pages` | Público (só `status='published'`) | Admin | Admin | Admin |
| `link_items` | Público | Admin | Admin | Admin |
| `anamneses` | **Admin** | **Público** | Admin | Admin |
| `user_profiles` | Próprio perfil / Admin | Trigger (auto) | Admin | — |

> "Admin" = usuário autenticado com `role = 'admin'` na tabela `user_profiles`.
> "Público" = qualquer visitante, autenticado ou não.
> "Próprio perfil" = usuário vê apenas o registro onde `id = auth.uid()`.

---

## Checklist para recriar o banco

- [ ] Criar projeto no Supabase
- [ ] Executar `schema.sql` no SQL Editor
- [ ] Verificar se a extensão `pgcrypto` está ativa
- [ ] Verificar se o trigger `handle_new_user` foi criado em `auth.users`
- [ ] Criar bucket `media` (público) no Storage
- [ ] Aplicar políticas de Storage (leitura pública; upload/update/delete admin; upload público para testimonials/anamnese)
- [ ] Criar as 9 tabelas + `user_profiles`
- [ ] Habilitar RLS em todas as tabelas
- [ ] Aplicar todas as políticas RLS conforme descrito
- [ ] Registrar o usuário admin no Supabase Auth
- [ ] Atualizar `user_profiles.role = 'admin'` para o usuário admin
- [ ] Criar 1 registro em `site_settings` com os dados da artista
- [ ] Configurar `.env` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
- [ ] Testar uploads, leitura e escrita em cada tabela

---

*Documento gerado em 2026-07-07. Referência: `schema.sql` e `base44/entities/*.jsonc`.*