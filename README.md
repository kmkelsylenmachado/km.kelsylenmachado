const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# KM Kelsylen Machado — Tattoo & Arte

Site portfólio profissional para a tatuadora e artista Kelsylen Machado. Inclui galeria de portfólio, catálogo de artes disponíveis para reserva, ateliê de peças autorais, depoimentos de clientes e conteúdo informativo de cuidados pré/pós tatuagem.

---

## Visão Geral

Aplicação React SPA (Single Page Application) construída com Vite, Tailwind CSS e shadcn/ui. O projeto utiliza **Supabase Storage** para upload de imagens e áudio, e a plataforma **Base44** para banco de dados (entities) e autenticação.

> ⚠️ **Importante:** Este projeto ainda depende da plataforma Base44 para banco de dados e autenticação. Consulte `MIGRATION.md` para o guia completo de remoção dessa dependência.

---

## Tecnologias Utilizadas

| Categoria              | Tecnologia                                      |
| ---------------------- | ----------------------------------------------- |
| Framework              | React 18                                        |
| Build Tool             | Vite 6                                          |
| Estilização            | Tailwind CSS 3 + shadcn/ui (Radix UI)          |
| Roteamento             | React Router DOM 6                              |
| Data Fetching / Cache | TanStack React Query 5                         |
| Animações              | Framer Motion 11                                |
| Ícones                 | Lucide React                                    |
| Storage de Arquivos    | Supabase Storage (`@supabase/supabase-js`)     |
| Banco de Dados         | Base44 Entities → migrar para Supabase          |
| Autenticação           | Base44 Auth → migrar para Supabase Auth         |
| Páginas Institucionais | InstitutionPage (blocos editáveis via admin)    |
| Links/Contatos         | LinkItem (estilo Linktree, administrável)       |

---

## Estrutura de Pastas

```
.
├── public/
│   ├── images/              # Assets estáticos (logos, símbolos)
│   └── manifest.json        # PWA manifest
├── src/
│   ├── api/
│   │   └── base44Client.js  # Cliente do SDK Base44 (remover após migração)
│   ├── components/
│   │   ├── admin/            # Componentes do painel administrativo
│   │   ├── home/             # Seções da página inicial
│   │   ├── testimonials/     # Componentes de depoimentos
│   │   ├── ui/               # shadcn/ui (primitivos)
│   │   ├── Layout.jsx       # Layout wrapper (Header + Outlet + Footer)
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── ...               # Outros componentes reutilizáveis
│   ├── config/
│   │   ├── appConfig.js     # Config central (contato, redes, Supabase)
│   │   └── assets.js        # URLs de imagens centralizadas
│   ├── lib/
│   │   ├── AuthContext.jsx  # Provider de autenticação (Base44 → migrar)
│   │   ├── app-params.js    # Parâmetros da plataforma Base44 (remover)
│   │   ├── supabaseClient.js# Cliente Supabase (Storage)
│   │   ├── supabaseUpload.js# Helper de upload para Supabase
│   │   ├── compressImage.js # Compressão de imagens antes do upload
│   │   ├── query-client.js  # Instância do React Query Client
│   │   └── PageNotFound.jsx # Página 404
│   ├── pages/
│   │   ├── admin/            # Páginas do painel administrativo
│   │   ├── Home.jsx
│   │   ├── Portfolio.jsx
│   │   ├── Disponiveis.jsx
│   │   ├── Loja.jsx
│   │   ├── Cuidados.jsx
│   │   ├── Depoimentos.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ForgotPassword.jsx
│   │   └── ResetPassword.jsx
│   ├── services/
│   │   ├── baseEntityService.js  # Factory: abstrai db.entities
│   │   ├── authService.js        # Abstrai db.auth
│   │   ├── portfolioService.js
│   │   ├── availableArtService.js
│   │   ├── productService.js
│   │   ├── testimonialService.js
│   │   ├── siteSettingsService.js
│   │   ├── careContentService.js
│   │   └── index.js              # Barrel export
│   ├── App.jsx              # Roteador principal
│   ├── main.jsx             # Entry point
│   └── index.css            # Design tokens (CSS variables) + Tailwind
├── base44/
│   ├── entities/            # Schemas das entidades (JSON)
│   └── config.jsonc         # Config da plataforma Base44 (remover)
├── .env.example             # Template de variáveis de ambiente
├── MIGRATION.md             # Guia de migração (remover Base44)
├── PROJECT_STRUCTURE.md     # Documentação de arquitetura
├── TODO_INDEPENDENCE.md     # Checklist de independência
├── vite.config.js
├── tailwind.config.js
├── jsconfig.json
└── package.json
```

---

## Instalação

### Pré-requisitos

- **Node.js** 18 ou superior
- **npm** 9 ou superior

### Passos

```bash
# 1. Clone o repositório
git clone <url-do-repo>
cd km-kelsylen-machado

# 2. Instale as dependências
npm install

# 3. Copie o arquivo de variáveis de ambiente
cp .env.example .env

# 4. Preencha o .env com suas credenciais do Supabase
#    (veja a seção "Configurar .env" abaixo)

# 5. Inicie o servidor de desenvolvimento
npm run dev
```

O app estará disponível em `http://localhost:5173`.

---

## Configurar o arquivo `.env`

Crie um arquivo `.env` na raiz do projeto (ou copie `.env.example`):

```env
# Supabase
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
VITE_SUPABASE_BUCKET=media
```

| Variável                | Descrição                                          |
| ----------------------- | -------------------------------------------------- |
| `VITE_SUPABASE_URL`     | URL do projeto Supabase (Dashboard → Settings → API)|
| `VITE_SUPABASE_ANON_KEY`| Chave anônima (public) do Supabase                  |
| `VITE_SUPABASE_BUCKET`  | Nome do bucket de Storage (padrão: `media`)         |

> As credenciais atuais do Supabase estão em `src/config/appConfig.js` como fallback. Definir via `.env` tem prioridade.

---

## Configurar o Supabase

### 1. Criar projeto

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Anote a **Project URL** e a **anon key** (Settings → API).
3. Preencha o arquivo `.env` com esses valores.

### 2. Criar bucket de Storage

1. Vá em **Storage → New bucket**.
2. Crie um bucket chamado `media` (ou o valor de `VITE_SUPABASE_BUCKET`).
3. Configure as políticas de RLS:

```sql
-- Permitir leitura pública (para exibir imagens)
CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');

-- Permitir upload para usuários autenticados
CREATE POLICY "Authenticated upload" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media');

-- Permitir update/delete para admins (opcional)
CREATE POLICY "Admin manage" ON storage.objects
  FOR ALL TO authenticated USING (bucket_id = 'media');
```

### 3. Migração futura de DB e Auth

Após remover a dependência da Base44 (ver `MIGRATION.md`), você criará tabelas no Supabase para substituir as entities:

| Entity Base44     | Tabela Supabase sugerida |
| ----------------- | ----------------------- |
| PortfolioItem     | `portfolio_items`       |
| AvailableArt      | `available_arts`         |
| ShopProduct       | `shop_products`         |
| Testimonial       | `testimonials`           |
| SiteSettings      | `site_settings`          |
| CareContent       | `care_contents`          |
| InstitutionPage   | `institution_pages`     |
| LinkItem          | `link_items`            |

---

## Executar localmente

```bash
npm run dev
```

O Vite iniciará em `http://localhost:5173` com Hot Module Replacement (HMR).

---

## Build

```bash
# Gerar build de produção
npm run build

# Pré-visualizar o build
npm run preview
```

Os arquivos compilados ficam em `dist/`.

---

## Publicar

### Vercel

```bash
npm i -g vercel
vercel
```

Configurações:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** adicionar as variáveis do `.env`

### Netlify

1. Arraste a pasta `dist/` para o Netlify Drop, **ou**
2. Conecte o repositório Git:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
   - **Environment Variables:** adicionar as variáveis do `.env`

### VPS / Estático

```bash
npm run build
# Copie o conteúdo de dist/ para o servidor web (Nginx, Apache, etc.)
```

> Para SPA com React Router, configure o servidor para redirecionar todas as rotas para `index.html`.

---

## Arquitetura

### Visão geral

```
┌─────────────────────────────────────────────────────┐
│                    PAGES (UI)                        │
│  Home, Portfolio, Disponiveis, Loja, Cuidados,      │
│  Depoimentos, Admin*, Login, Register, etc.          │
└───────────────────────┬─────────────────────────────┘
                        │ usa
                        ▼
┌─────────────────────────────────────────────────────┐
│                  SERVICES LAYER                      │
│  portfolioService, productService, authService,     │
│  siteSettingsService, etc.                           │
└───────┬───────────────────────────────┬─────────────┘
        │                               │
        ▼                               ▼
┌──────────────────────┐   ┌──────────────────────────┐
│ baseEntityService    │   │ supabaseUpload           │
│ (abstrai db.     │   │ (Storage direto)         │
│  entities)           │   │                          │
└──────┬───────────────┘   └──────────┬───────────────┘
       │                              │
       ▼                              ▼
┌──────────────────────┐   ┌──────────────────────────┐
│ base44Client.js      │   │ supabaseClient.js        │
│ (SDK Base44)         │   │ (SDK Supabase)           │
└──────────────────────┘   └──────────────────────────┘
```

### Camada de Services

O padrão de services isola toda a lógica de acesso a dados da camada de UI:

- **`baseEntityService.js`**: fábrica que cria serviços CRUD para cada entidade. Hoje delega para `db.entities`, mas ao migrar para Supabase basta trocar a implementação interna — nenhuma página ou componente precisa ser alterado.
- **`authService.js`**: abstrai `db.auth`. Mesmo princípio: trocar a implementação interna migra tudo de uma vez.
- **Services específicos** (`portfolioService.js`, `productService.js`, etc.): chamam `createEntityService('NomeDaEntidade')` e expõem os métodos `list`, `filter`, `get`, `create`, `update`, `delete`, etc.
- **`index.js`**: barrel export centralizando todos os services em `import { portfolioService, authService } from '@/services'`.

### Pasta `config/`

- **`appConfig.js`**: identidade do site (nome, título, descrição), contato (WhatsApp), redes sociais (Instagram, TikTok), credenciais Supabase (com fallback para `.env`), e helper `getWhatsAppUrl(message)`.
- **`assets.js`**: URLs de todas as imagens estáticas centralizadas. Nenhum componente contém URLs hardcoded — todos importam deste arquivo.

### Assets

Todas as imagens estáticas estão em `public/images/`:
- `star-symbol.png` — estrela de oito pontas (header, footer, favicon)
- `km-logo.png` — logo "KM" na página inicial
- `star-divider.png` — divisor entre seções

Referenciadas via `src/config/assets.js`, nunca diretamente no JSX.

### Fluxo de Autenticação

```
Usuário acessa /admin
    │
    ▼
ProtectedRoute verifica auth (useAuth)
    │
    ├── Não autenticado → redirect /login
    │       │
    │       ▼
    │   Login.jsx → db.auth.loginViaEmailPassword()
    │       │
    │       ▼
    │   Token definido → redirect /admin
    │
    └── Autenticado → renderiza AdminPage
```

- **`AuthContext.jsx`**: provider global que gerencia estado de autenticação (`user`, `isAuthenticated`, `isLoadingAuth`).
- **`ProtectedRoute.jsx`**: wrapper de rota que verifica auth antes de renderizar.
- **Fluxo de registro**: Register → OTP → verifyOtp → setToken → redirect.
- **Logout**: `authService.logout()` limpa o token e redireciona.

### Fluxo de Upload

```
Usuário seleciona arquivo
    │
    ▼
compressImage.js (redimensiona para max 1600px, JPEG 85%)
    │
    ▼
supabaseUpload.js
    │  ├── Gera nome único (timestamp + random)
    │  ├── Separa em /images ou /audio
    │  └── supabase.storage.from('media').upload()
    │
    ▼
Retorna URL pública → salva na entity
```

### Fluxo de Dados

```
Página (useQuery)
    │
    ▼
Service (ex: portfolioService.list())
    │
    ▼
baseEntityService → db.entities.PortfolioItem.list()
    │
    ▼
base44Client.js → SDK Base44 → API remota
    │
    ▼
Retorna dados → React Query cache → renderiza UI
```

- **Leitura**: `useQuery` do React Query gerencia cache, loading e error states.
- **Escrita**: `useMutation` + `queryClient.invalidateQueries()` para refresh automático.
- **Realtime**: o SDK Base44 suporta subscriptions (não utilizado atualmente).

---

## Links úteis

- [MIGRATION.md](./MIGRATION.md) — Guia completo para remover a dependência da Base44
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) — Documentação detalhada da arquitetura
- [TODO_INDEPENDENCE.md](./TODO_INDEPENDENCE.md) — Checklist de migração