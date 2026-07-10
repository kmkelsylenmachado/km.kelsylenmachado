const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# ARCHITECTURE.md — Análise Completa da Arquitetura do Projeto

> **Documento:** Análise técnica da arquitetura de software
> **Data:** 2026-07-07
> **Projeto:** KM Kelsylen Machado — Portfólio de Tatuagem & Arte
> **Stack:** React 18 + Vite + Tailwind CSS + Supabase (em migração)

---

## Índice

1. [Visão Geral](#1-visão-geral)
2. [Estrutura de Diretórios](#2-estrutura-de-diretórios)
3. [Por Que Cada Pasta Existe](#3-por-que-cada-pasta-existe)
4. [Responsabilidade dos Componentes](#4-responsabilidade-dos-componentes)
5. [Responsabilidade dos Services](#5-responsabilidade-dos-services)
6. [Responsabilidade das Configurações](#6-responsabilidade-das-configurações)
7. [Dependências entre Módulos](#7-dependências-entre-módulos)
8. [Dependências Futuras](#8-dependências-futuras)
9. [Pontos Fortes](#9-pontos-fortes)
10. [Possíveis Melhorias](#10-possíveis-melhorias)

---

## 1. Visão Geral

### O que é este projeto

Um site institucional e portfólio para uma tatuadora/artista visual, com:

- **Site público:** galeria de portfólio, artes disponíveis para reserva, ateliê de peças, depoimentos de clientes, página de cuidados (pré/pós tatuagem), páginas institucionais dinâmicas (Sobre Mim, Anamnese) e página de contatos estilo Linktree.
- **Painel administrativo:** CRUD completo para gerenciar todo o conteúdo do site, moderação de depoimentos, criação de páginas institucionais via editor de blocos.
- **Formulários públicos:** depoimentos (com fotos e áudio) e anamnese (formulário de saúde extenso com assinatura).

### Padrão arquitetural

O projeto segue uma arquitetura **em camadas** com **separação de responsabilidades**:

```
┌─────────────────────────────────────────────────────┐
│                    UI Layer                         │
│  (Pages + Components — React + Tailwind)            │
├─────────────────────────────────────────────────────┤
│                Service Layer                        │
│  (src/services/ — abstração de dados)               │
├─────────────────────────────────────────────────────┤
│              Infrastructure Layer                    │
│  (SDK Base44 / Supabase Client)                     │
├─────────────────────────────────────────────────────┤
│                Backend (BaaS)                       │
│  (Base44 → migrando para Supabase)                  │
└─────────────────────────────────────────────────────┘
```

### Estado da migração

A camada de UI está **100% desacoplada** do backend. A camada de services é o **ponto único de substituição** — ao trocar a implementação de `baseEntityService.js` e `authService.js`, todo o app migra de Base44 para Supabase sem alterações nas páginas.

---

## 2. Estrutura de Diretórios

```
projeto/
├── src/
│   ├── api/                    # Cliente Base44 (legado — será removido)
│   ├── components/             # Componentes React reutilizáveis
│   │   ├── ui/                 # Componentes shadcn/ui (design system)
│   │   ├── admin/              # Componentes específicos do admin
│   │   ├── home/               # Componentes da página inicial
│   │   ├── testimonials/       # Componentes de depoimentos
│   │   └── paginas/            # Componentes de páginas institucionais
│   ├── config/                 # Configurações centralizadas
│   ├── hooks/                  # Hooks customizados
│   ├── lib/                    # Utilitários, AuthContext, clientes
│   ├── pages/                  # Páginas/routing do app
│   │   └── admin/              # Páginas do painel administrativo
│   ├── services/               # Camada de abstração de dados
│   ├── utils/                  # Funções utilitárias
│   ├── App.jsx                 # Roteador principal
│   ├── main.jsx                # Entry point do React
│   └── index.css               # Estilos globais + design tokens
├── base44/                     # Schemas de entidades (legado — referência)
│   ├── entities/               # Definições JSON das entidades
│   └── config.jsonc            # Configuração do app no Base44
├── public/
│   ├── images/                 # Assets estáticos (logos, símbolos)
│   └── manifest.json           # PWA manifest
├── schema.sql                   # Schema SQL para Supabase
├── package.json
├── vite.config.js
├── tailwind.config.js
├── jsconfig.json
└── index.html
```

---

## 3. Por Que Cada Pasta Existe

### `src/api/`

**Propósito:** Cliente do SDK db.

**Status:** Legado — será removido após migração para Supabase.

**Conteúdo:**
- `base44Client.js` — inicializa o cliente Base44 com `appId`, `token`, `functionsVersion`.

**Por que existe como pasta separada:** Isola a inicialização do cliente externo para que seja fácil de localizar e substituir. Após a migração, esta pasta é deletada e o cliente Supabase (em `src/lib/supabaseClient.js`) assume.

---

### `src/components/`

**Propósito:** Componentes React reutilizáveis que compõem a UI.

**Subpastas e porquê:**

#### `src/components/ui/`

**Propósito:** Design system base — componentes shadcn/ui (baseados em Radix UI).

**Conteúdo:** Button, Input, Textarea, Label, Dialog, Select, Checkbox, Tabs, Toast, Dropdown, etc. (40+ componentes).

**Por que existe separado:** Estes são componentes **genéricos e desacoplados do domínio**. Não sabem nada sobre "portfólio" ou "depoimentos" — são blocos de construção reutilizáveis. Podem ser copiados para qualquer projeto. São gerados pela CLI do shadcn/ui e não devem ser editados (exceto estilo).

#### `src/components/admin/`

**Propósito:** Componentes específicos da área administrativa.

**Conteúdo:**
- `AdminNav.jsx` — barra de navegação do painel admin com links e logout.
- `ImageUpload.jsx` — uploader de imagem única com compressão.

**Por que existe separado:** Componentes que só fazem sentido no contexto admin. Se o projeto crescer com mais funcionalidades admin, novos componentes ficam aqui.

#### `src/components/home/`

**Propósito:** Componentes exclusivos da página inicial.

**Conteúdo:**
- `HeroSection.jsx` — seção hero com foto, nome, bio e Instagram.
- `NavigationButtons.jsx` — linha de botões de navegação (gerados dinamicamente).
- `PortfolioPreview.jsx` — preview de itens do portfólio em destaque.
- `AvailablePreview.jsx` — preview de artes disponíveis em destaque.
- `ShopPreview.jsx` — preview de produtos do ateliê.

**Por que existe separado:** A Home é uma página composta por várias seções. Separar cada seção em um componente mantém `Home.jsx` limpo e permite reuso em outras páginas se necessário.

#### `src/components/testimonials/`

**Propósito:** Componentes relacionados a depoimentos.

**Conteúdo:**
- `TestimonialForm.jsx` — formulário de envio (nome, avaliação, texto, fotos, áudio).
- `TestimonialCard.jsx` — card de exibição de um depoimento (com lightbox e player de áudio).
- `StarRating.jsx` — seletor/exibição de estrelas (1–5).
- `MultiImageUpload.jsx` — uploader de múltiplas imagens com compressão.

**Por que existe separado:** Depoimentos têm lógica complexa (upload de mídia, lightbox, expansão de texto) que merece isolamento. `MultiImageUpload` é reusado também no editor de páginas institucionais.

#### `src/components/paginas/`

**Propósito:** Componentes para o sistema de páginas institucionais dinâmicas (CMS interno).

**Conteúdo:**
- `BlockRenderer.jsx` — renderiza um bloco de conteúdo (título, texto, imagens) na página pública.
- `PaginaBlockEditor.jsx` — editor de blocos no admin (adicionar, remover, reordenar).
- `DynamicIcon.jsx` — mapeia nomes de ícones (strings) para componentes lucide-react.

**Por que existe separado:** O sistema de páginas institucionais é um mini-CMS. Tem lógica de serialização/deserialização de blocos e renderização dinâmica que merece isolamento.

### `src/config/`

**Propósito:** Centralização de configurações de negócio e infraestrutura.

**Conteúdo:**
- `appConfig.js` — configurações do site (nome, WhatsApp, redes sociais, credenciais Supabase, helper de WhatsApp URL).
- `assets.js` — mapeamento de assets estáticos (logos, símbolos) para evitar URLs espalhadas no código.

**Por que existe separado:** Single source of truth. Qualquer ajuste de negócio (número de WhatsApp, URL do Instagram, credenciais de backend) é feito em um único lugar. Nenhum componente deve conter URLs ou valores hardcoded.

### `src/hooks/`

**Propósito:** Hooks customizados do React.

**Conteúdo:**
- `use-mobile.jsx` — detecta se o dispositivo é mobile.

**Por que existe separado:** Hooks são lógica reutilizável que não renderiza UI. Mantê-los isolados facilita o teste e o reuso.

### `src/lib/`

**Propósito:** Utilitários, clientes externos e contexto de autenticação.

**Conteúdo:**
- `AuthContext.jsx` — Provider e hook `useAuth()` para gerenciar estado de autenticação.
- `supabaseClient.js` — inicializa o cliente Supabase (URL + key).
- `supabaseUpload.js` — função `uploadToSupabase(file)` para Storage.
- `compressImage.js` — compressão de imagens via Canvas API antes do upload.
- `app-params.js` — extrai parâmetros do Base44 da URL/localStorage (legado).
- `query-client.js` — configuração do React Query Client.
- `PageNotFound.jsx` — página 404.
- `utils.js` — função `cn()` para merge de classes Tailwind.

**Por que existe separado:** Diferente de `config/` (valores), `lib/` contém **lógica de infraestrutura** — clientes de API, contexto, helpers. É a "cola" entre a UI e os services.

### `src/pages/`

**Propósito:** Páginas/routing do aplicativo.

**Conteúdo (público):**
- `Home.jsx` — página inicial.
- `Portfolio.jsx` — galeria de portfólio com filtros.
- `Disponiveis.jsx` — artes disponíveis com WhatsApp.
- `Loja.jsx` — ateliê de peças com status.
- `Cuidados.jsx` — pré e pós tatuagem.
- `Depoimentos.jsx` — lista + formulário de depoimentos.
- `Pagina.jsx` — renderiza página institucional por slug.
- `Contatos.jsx` — links de contato (Linktree).
- `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx` — auth.

**Conteúdo (admin — `src/pages/admin/`):**
- `AdminDashboard.jsx` — painel principal.
- `AdminSettings.jsx` — configurações do site.
- `AdminPortfolio.jsx`, `AdminDisponiveis.jsx`, `AdminLoja.jsx`, `AdminCuidados.jsx` — CRUD de cada entidade.
- `AdminDepoimentos.jsx` — moderação de depoimentos.
- `AdminPaginas.jsx` — lista de páginas institucionais.
- `AdminPaginaEditor.jsx` — editor de página (com editor de blocos e preview ao vivo).
- `AdminContatos.jsx` — CRUD de links de contato.

**Por que existe separado:** Cada página é uma rota. Separar público de admin (em subpasta) reflete a separação de acesso e facilita a navegação no VS Code.

### `src/services/`

**Propósito:** Camada de abstração de dados — interface entre UI e backend.

**Conteúdo:**
- `index.js` — barrel export (agrupa todos os services em um import).
- `baseEntityService.js` — factory que cria services para entidades CRUD.
- `authService.js` — abstração de autenticação.
- `portfolioService.js`, `availableArtService.js`, `productService.js`, `testimonialService.js`, `siteSettingsService.js`, `careContentService.js`, `linkItemService.js` — services de entidades (todos usam a factory).
- `institutionPageService.js` — service especial com serialização de `blocks_data`.

**Por que existe separado:** Esta é a **camada mais crítica** da arquitetura. É o ponto único de acoplamento com o backend. Trocar de Base44 para Supabase (ou qualquer outro backend) requer mudar apenas esta pasta. Nenhuma página ou componente sabe qual backend está sendo usado.

### `src/utils/`

**Propósito:** Funções utilitárias puras.

**Conteúdo:**
- `index.ts` — funções helper (formatting, parsing, etc.).

**Por que existe separado:** Funções puras sem dependências de React ou backend. Podem ser testadas isoladamente e reusadas em qualquer lugar.

### `base44/`

**Propósito:** Schemas das entidades no formato Base44 (JSON).

**Conteúdo:**
- `entities/*.jsonc` — definição de cada entidade (campos, tipos, RLS).
- `config.jsonc` — configuração do app no db.

**Status:** Legado — após migração, serve apenas como referência dos schemas originais. Não é usado pelo runtime.

### `public/`

**Propósito:** Assets estáticos servidos diretamente pelo Vite.

**Conteúdo:**
- `images/` — logos (km-logo.png, star-symbol.png, star-divider.png).
- `manifest.json` — PWA manifest.

**Por que existe separado:** Arquivos em `public/` são copiados para a raiz do build sem processamento. Imagens referenciadas como `/images/km-logo.png` no código são resolvidas daqui.

---

## 4. Responsabilidade dos Componentes

### Componentes de UI (shadcn/ui)

| Componente | Responsabilidade | Dependências |
|---|---|---|
| `Button` | Botão estilizado com variantes (default, outline, ghost, destructive) e tamanhos | `class-variance-authority`, `@radix-ui/react-slot` |
| `Input` | Campo de texto estilizado | — |
| `Textarea` | Área de texto multiline | — |
| `Label` | Label acessível para formulários | `@radix-ui/react-label` |
| `Dialog` | Modal acessível | `@radix-ui/react-dialog` |
| `Select` | Dropdown de seleção | `@radix-ui/react-select` |
| `Checkbox` | Checkbox estilizado | `@radix-ui/react-checkbox` |
| `Tabs` | Abas | `@radix-ui/react-tabs` |
| `Toast` / `useToast` | Notificações temporárias | `@radix-ui/react-toast` |
| `Drawer` (via vaul) | Bottom sheet para filtros mobile | `vaul` |

> **Design system completo:** 40+ componentes shadcn/ui em `src/components/ui/`. São a base visual do app. Não contêm lógica de negócio.

### Componentes de Layout

| Componente | Responsabilidade |
|---|---|
| `Layout` | Wrapper para páginas públicas: `<Header /> + <Outlet /> + <Footer />` |
| `Header` | Cabeçalho fixo no topo com logo (StarSymbol) e botão voltar (se não estiver na Home) |
| `Footer` | Rodapé com logo, links sociais (Instagram, WhatsApp, TikTok) e **easter egg** (7 cliques na estrela → /admin) |
| `AdminNav` | Barra de navegação do painel admin (sticky, com links para todas as seções + "Ver Site" + "Sair") |
| `ProtectedRoute` | Guarda rotas admin: verifica auth, redireciona para login se não autenticado |
| `ScrollToTop` | Rola para o topo ao mudar de rota |

### Componentes Compartilhados

| Componente | Responsabilidade | Onde é usado |
|---|---|---|
| `BackToHome` | Botão/link "Voltar" para `/` | Topo de todas as páginas internas |
| `SectionDivider` | Separador visual decorativo entre seções | Cuidados, Pagina |
| `StarSymbol` | Símbolo de estrela (imagem estática) | Header, Footer, Contatos |
| `WhatsAppButton` | Botão que abre WhatsApp com mensagem pré-preenchida | Disponiveis, Loja |
| `ImageCarousel` | Carrossel de imagens com setas + swipe + indicadores | Portfolio, Loja |
| `ExpandableText` | Texto truncado com "Ler mais/ler menos" | Portfolio, Disponiveis, Loja |
| `SortFilter` | Filtro de ordenação em drawer (recentes, preço, etc.) | Disponiveis, Loja |

### Componentes de Home

| Componente | Responsabilidade |
|---|---|
| `HeroSection` | Seção hero: foto de perfil (oval), logo KM, nome, bio, botão Instagram |
| `NavigationButtons` | Botões de navegação gerados dinamicamente (itens fixos + páginas institucionais publicadas) |
| `PortfolioPreview` | Preview de até 3 itens do portfólio em destaque + link para ver todos |
| `AvailablePreview` | Preview de até 3 artes disponíveis em destaque + link |
| `ShopPreview` | Preview de até 3 produtos recentes + link |

### Componentes de Depoimentos

| Componente | Responsabilidade |
|---|---|
| `TestimonialForm` | Formulário público: nome, estrelas, texto, serviço, fotos (até 5), áudio. Cria com `published: false` |
| `TestimonialCard` | Card de exibição: nome, verified badge, estrelas, texto expansível, galeria com lightbox, player de áudio, data |
| `StarRating` | Seletor de estrelas (interativo) ou exibição (readOnly) |
| `MultiImageUpload` | Upload de múltiplas imagens com compressão, grid de thumbnails, remoção individual |

### Componentes Admin

| Componente | Responsabilidade |
|---|---|
| `ImageUpload` | Upload de imagem única com compressão e preview, botão de remover |

### Componentes de Páginas Institucionais

| Componente | Responsabilidade |
|---|---|
| `BlockRenderer` | Renderiza um bloco (título, descrição, texto, imagens em grid) na página pública |
| `PaginaBlockEditor` | Editor de blocos no admin: adicionar, remover, reordenar (setas), editar campos |
| `DynamicIcon` | Mapeia string (ex: "instagram") para componente lucide-react (ex: `<Instagram />`); usado em Contatos e Links |

---

## 5. Responsabilidade dos Services

### Padrão: Factory Pattern

Todos os services de entidade são criados pela factory `createEntityService(entityName)`:

```javascript
const portfolioService = createEntityService('PortfolioItem');
```

A factory retorna um objeto com os métodos CRUD padronizados:

| Método | Assinatura | Descrição |
|---|---|---|
| `list` | `(sort, limit)` | Lista registros, opcionalmente ordenados e limitados |
| `filter` | `(query, sort, limit)` | Filtra por campos (match exato), ordena, limita |
| `get` | `(id)` | Busca um registro por ID |
| `create` | `(data)` | Cria um novo registro |
| `update` | `(id, data)` | Atualiza um registro por ID |
| `delete` | `(id)` | Exclui um registro por ID |
| `bulkCreate` | `(items[])` | Cria múltiplos registros |
| `updateMany` | `(query, update)` | Atualiza múltiplos registros que casam com a query |
| `deleteMany` | `(query)` | Exclui múltiplos registros |

### Service por entidade

| Service | Entidade | Tabela Supabase | Responsabilidade |
|---|---|---|---|
| `portfolioService` | PortfolioItem | `portfolio_items` | CRUD de trabalhos do portfólio |
| `availableArtService` | AvailableArt | `available_arts` | CRUD de artes disponíveis para reserva |
| `productService` | ShopProduct | `shop_products` | CRUD de produtos do ateliê |
| `testimonialService` | Testimonial | `testimonials` | CRUD de depoimentos (create é público, read/update/delete são admin) |
| `siteSettingsService` | SiteSettings | `site_settings` | CRUD de configurações globais (singleton) |
| `careContentService` | CareContent | `care_contents` | CRUD de conteúdo de cuidados (pré/pós/direitos/info) |
| `linkItemService` | LinkItem | `link_items` | CRUD de links de contato |
| `institutionPageService` | InstitutionPage | `institution_pages` | CRUD de páginas institucionais **com serialização de blocks_data** |

### Services especiais

#### `institutionPageService`

**Diferencial:** A entidade `InstitutionPage` tem um campo `blocks_data` que é uma **string JSON** (no Base44) / **JSONB** (no Supabase). O service faz a serialização/deserialização transparente:

- **Leitura:** `parsePage()` converte `blocks_data` (string) → `blocks` (array de objetos).
- **Escrita:** `serializePage()` converte `blocks` (array) → `blocks_data` (string JSON).
- **Método extra:** `getBySlug(slug)` — busca por slug em vez de ID.

Isso permite que `BlockRenderer` e `PaginaBlockEditor` trabalhem com arrays de blocos nativamente, sem saber que estão sendo serializados.

#### `authService`

**Responsabilidade:** Abstrair a autenticação.

**Métodos:**
- `me()` — retorna o usuário atual.
- `logout(redirectUrl)` — encerra sessão e redireciona.
- `redirectToLogin(nextUrl)` — redireciona para a página de login.
- `isAuthenticated()` — retorna booleano.
- `updateMe(data)` — atualiza dados do usuário atual.

**Status:** Hoje delega para `db.auth`. Na migração, será reescrito para usar `supabase.auth`.

### Service barrel: `index.js`

O arquivo `src/services/index.js` é um **barrel export** — agrupa todos os services em um único import:

```javascript
import { portfolioService, productService, authService } from '@/services';
```

Em vez de:

```javascript
import { portfolioService } from '@/services/portfolioService';
import { productService } from '@/services/productService';
import { authService } from '@/services/authService';
```

**Vantagem:** Imports mais limpos nas páginas. Se um service mudar de arquivo, apenas o barrel precisa ser atualizado.

---

## 6. Responsabilidade das Configurações

### `src/config/appConfig.js`

**Responsabilidade:** Single source of truth para configurações de negócio e infraestrutura.

**Conteúdo:**

| Seção | Campos | Uso |
|---|---|---|
| **Identidade** | `siteName`, `siteTitle`, `siteDescription` | Metadata do site, título da aba |
| **Contato** | `whatsappNumber`, `whatsappDefaultMessage`, `email` | Botões de WhatsApp |
| **Social** | `instagram`, `tiktok` | Links do Footer |
| **Supabase** | `url`, `publishableKey`, `bucket` | Cliente Supabase (Storage e futuro DB/Auth) |
| **Helper** | `getWhatsAppUrl(message)` | Monta URL `wa.me` com mensagem codificada |

**Por que centralizar:**
- Evita URLs/números espalhados pelo código.
- Facilita mudança de ambiente (dev/prod) via `.env`.
- Um único lugar para ajustar informações de negócio.

### `src/config/assets.js`

**Responsabilidade:** Centralização de assets estáticos.

**Conteúdo:**
```javascript
export const assets = {
  starSymbol: '/images/star-symbol.png',
  kmLogo: '/images/km-logo.png',
  starDivider: '/images/star-divider.png',
  favicon: '/images/star-symbol.png',
};
```

**Por que centralizar:**
- Evita URLs hardcoded nos componentes.
- Se um asset mudar de pasta ou nome, apenas este arquivo é editado.
- Facilita a migração de CDN (ex: media.db.com) para local (`/images/`).

### `vite.config.js`

**Responsabilidade:** Configuração do bundler Vite.

**Conteúdo:**
- Plugin React (`@vitejs/plugin-react`).
- Plugin Base44 (`@base44/vite-plugin`) — **será removido** após migração.
- Alias `@` → `./src` (para imports como `@/components/...`).

### `tailwind.config.js`

**Responsabilidade:** Configuração do Tailwind CSS.

**Conteúdo:**
- `content` — arquivos escaneados para gerar CSS.
- `theme.extend` — mapeia design tokens (definidos em `src/index.css`) para classes Tailwind:
  - `colors` (background, foreground, primary, secondary, muted, accent, etc.)
  - `fontFamily` (heading, body, display, mono)
  - `borderRadius` (baseado em `--radius`)
  - Animações (accordion)
- Plugin `tailwindcss-animate`.

### `src/index.css`

**Responsabilidade:** Design tokens + estilos globais.

**Conteúdo:**
- `@import` das fontes (EB Garamond + Quicksand do Google Fonts).
- `:root` — variáveis CSS (cores em HSL, fontes, radius).
- `.dark` — sobrescritas para modo escuro (neste projeto, o tema é sempre escuro).
- Estilos base (body, headings, scrollbar customizada).
- Comportamentos de UX (disable overscroll, prevent highlights em botões).

### `jsconfig.json`

**Responsabilidade:** Configuração do TypeScript/IntelliSense para JavaScript.

**Conteúdo:** Define o alias `@` e permite autocomplete no VS Code.

### `package.json`

**Responsabilidade:** Manifesto do projeto Node.

**Scripts:**
- `dev` — inicia servidor de desenvolvimento (Vite).
- `build` — gera build de produção.
- `lint` — roda ESLint.
- `preview` — serve o build localmente para teste.

**Dependências principais:**
- React 18 + React DOM.
- React Router DOM (rotas).
- @tanstack/react-query (cache e sync de dados).
- @supabase/supabase-js (cliente Supabase).
- @base44/sdk + @base44/vite-plugin (legado — removido na migração).
- framer-motion (animações).
- lucide-react (ícones).
- Radix UI (componentes acessíveis).
- Tailwind CSS + tailwindcss-animate.
- date-fns, moment (datas).
- lodash (utilidades).

### `eslint.config.js`

**Responsabilidade:** Configuração do linter.

**Plugins:** react, react-hooks, react-refresh, unused-imports.

**Por que existe:** Mantém a qualidade do código (imports não usados, hooks mal usados, etc.) em todo o time.

---

## 7. Dependências entre Módulos

### Grafo de dependências (simplificado)

```
App.jsx
  ├── AuthContext (lib/AuthContext)
  ├── QueryClientProvider (lib/query-client)
  ├── Router (react-router-dom)
  ├── Layout (components/Layout)
  │     ├── Header
  │     │     └── StarSymbol
  │     ├── Footer
  │     │     ├── StarSymbol
  │     │     └── appConfig (config)
  │     └── <Outlet /> → Páginas
  └── Páginas (pages/*)
        └── Services (services/*)
              └── baseEntityService
                    └── base44Client (api/) ← legado
                    └── supabaseClient (lib/) ← futuro
```

### Dependências críticas

| Módulo | Depende de | Tipo |
|---|---|---|
| Todas as páginas | `@/services` | Forte (import direto) |
| Todos os services | `baseEntityService` | Forte (factory) |
| `baseEntityService` | `base44Client` ou `supabaseClient` | Forte (cliente externo) |
| `AuthContext` | `db.auth` ou `supabase.auth` | Forte |
| Componentes de upload | `supabaseUpload` + `compressImage` | Forte |
| `WhatsAppButton` | `appConfig.getWhatsAppUrl` | Forte |
| `HeroSection` | `appConfig.social` + `assets` | Média |
| `NavigationButtons` | `institutionPageService` | Forte (React Query) |
| Páginas admin | `AdminNav` + services + UI components | Forte |

### Acoplamento

**Baixo acoplamento (bom):**
- Páginas → Services: as páginas não sabem qual backend está sendo usado. Apenas chamam métodos do service.
- Services → Cliente externo: isolado em `baseEntityService` (futuro: `supabaseClient`).
- Componentes UI → Tailwind: classes são literais, puramente visuais.

**Alto acoplamento (atenção):**
- `AuthContext` ↔ páginas de auth (Login, Register, etc.): se o contexto mudar, todas as páginas de auth precisam ser atualizadas.
- `NavigationButtons` ↔ `navOrder` fixo + `institutionPageService`: a ordem dos botões é hardcoded.
- `Footer` ↔ rota `/admin`: easter egg de 7 cliques é específico deste app.

### Dependências circulares: nenhuma

O projeto não tem dependências circulares. O fluxo é sempre unidirecional:

```
UI → Services → Cliente externo → Backend
```

---

## 8. Dependências Futuras

### Migração para Supabase (planejada)

| Item | Impacto | Arquivos afetados |
|---|---|---|
| Reescrever `baseEntityService` | Médio | Apenas `baseEntityService.js` |
| Reescrever `authService` | Médio | Apenas `authService.js` |
| Reescrever `AuthContext` | Médio | `AuthContext.jsx` |
| Atualizar páginas de auth | Médio | `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx` |
| Remover `base44Client` | Baixo | Excluir arquivo |
| Remover `app-params` | Baixo | Excluir arquivo |
| Remover plugin Vite Base44 | Baixo | `vite.config.js` |
| Remover pacotes Base44 | Baixo | `package.json` |
| Atualizar `App.jsx` | Baixo | Trocar `isLoadingPublicSettings` por `isLoadingAuth` |

### Funcionalidades futuras (potenciais)

| Funcionalidade | Dependência necessária | Impacto arquitetural |
|---|---|---|
| **Pagamento online (Stripe)** | `@stripe/stripe-js` (já instalado) + backend para webhooks | Novo service `paymentService`; novos componentes de checkout; edge function no Supabase |
| **Agendamento de sessões** | Tabela `appointments` + calendário | Novo service + página pública de agendamento + página admin de gestão |
| **Blog/Notícias** | Reutilizar `InstitutionPage` ou nova entidade | Baixo impacto — já temos o padrão de CMS com blocos |
| **Notificações push** | Service worker + PWA | `public/manifest.json` já existe; adicionar `sw.js` |
| **Multi-idioma (i18n)** | `react-i18next` ou similar | Impacto alto — todas as strings precisam ser extraídas |
| **Analytics** | Vercel Analytics ou Google Analytics | Adicionar snippet no `index.html` |
| **SEO avançado** | `react-helmet` ou SSR | Impacto alto — mudança de SPA para SSR (Next.js) |
| **Busca全文** | Supabase Full Text Search | Novo service + componente de busca |
| **Chat ao vivo** | WebSocket ou serviço externo | Novo service + componente flutuante |

### Dependências técnicas a monitorar

| Dependência | Versão atual | Risco | Ação |
|---|---|---|---|
| React | 18.2 | Baixo | Considerar React 19 quando estável |
| Vite | 6.1 | Baixo | Manter atualizado |
| @supabase/supabase-js | 2.109 | Baixo | Manter atualizado |
| framer-motion | 11.16 | Médio | API muda entre majors; testar antes de atualizar |
| lucide-react | 0.475 | Baixo | Ícones podem ser renomeados entre versões |
| tailwindcss | 3.4 | Médio | Tailwind 4 tem breaking changes; avaliar antes de migrar |

---

## 9. Pontos Fortes

### 1. Separação clara de responsabilidades

A arquitetura em camadas (UI → Services → Backend) é o maior ponto forte. Cada camada tem uma responsabilidade bem definida:

- **UI** não sabe nada sobre o backend.
- **Services** não sabem nada sobre UI.
- **Cliente externo** é isolado em um único arquivo.

Isso torna a migração de backend viável sem reescrever a UI.

### 2. Padrão Factory nos services

O uso de `createEntityService(entityName)` garante que todos os services têm a mesma interface. Adicionar uma nova entidade é trivial:

```javascript
// 1. Criar o service (1 linha)
export const newService = createEntityService('NewEntity');

// 2. Adicionar ao barrel (1 linha em index.js)
export { newService } from './newService';

// 3. Usar nas páginas (import padrão)
import { newService } from '@/services';
```

### 3. Design system consistente (shadcn/ui + Tailwind)

- 40+ componentes base em `src/components/ui/` garantem consistência visual.
- Design tokens em `src/index.css` (CSS variables) mapeados no `tailwind.config.js`.
- Trocar o tema (cores, fontes) é editar um único arquivo.
- Componentes são acessíveis (Radix UI por baixo).

### 4. Cache e sincronização de dados (React Query)

Todas as listas usam `useQuery` e mutações usam `useMutation` com invalidação de cache. Vantagens:

- Dados são cacheados (menos requisições).
- Atualizações automáticas após mutações (invalidação).
- Loading e error states nativos.
- Fácil refetch em background.

### 5. Componentização granular

- Componentes pequenos (muitos com < 50 linhas).
- Cada componente em seu próprio arquivo.
- Foco em reuso (ex: `ImageCarousel`, `ExpandableText`, `WhatsAppButton` usados em múltiplas páginas).

### 6. CMS interno (páginas institucionais)

O sistema de `InstitutionPage` com editor de blocos permite que o admin crie páginas de conteúdo sem mexer no código. O `BlockRenderer` renderiza os blocos dinamicamente, e o `PaginaBlockEditor` permite adicionar/remover/reordenar blocos visualmente.

### 7. RLS bem definida

O `schema.sql` replica fielmente as políticas RLS das entidades do Base44:
- Leitura pública para conteúdo público (portfólio, produtos, cuidados, etc.).
- Escrita apenas para admins.
- Inserção pública para depoimentos e anamnese (com leitura restrita a admin para anamnese).
- Trigger automático de `user_profiles` no registro de novos usuários.

### 8. Assets centralizados

O `src/config/assets.js` e a pasta `public/images/` tornam o projeto autossuficiente — sem depender de CDNs externos para logos e símbolos.

### 9. Upload otimizado

- Compressão de imagens via Canvas API antes do upload (`compressImage.js`).
- Upload direto para Supabase Storage (sem passar pelo backend da app).
- URLs públicas retornadas são armazenadas nas entidades.

### 10. Mobile-first

O design é responsivo desde o início:
- Grids adaptativas (1 coluna mobile, 2 tablet, 3 desktop).
- Carrossel com swipe touch.
- Navegação otimizada para toque.
- `env(safe-area-inset-top)` no AdminNav (iPhone notch).

---

## 10. Possíveis Melhorias

### 1. Completar a migração para Supabase

**Problema:** O projeto ainda depende do SDK Base44 em `baseEntityService`, `authService`, `AuthContext`, `app-params`, `base44Client` e `vite.config.js`.

**Solução:** Seguir o `EXPORT_GUIDE.md` (passos 7–9). O impacto é baixo porque a arquitetura já está preparada.

**Prioridade:** 🔴 Alta

### 2. Substituir o Base44 Auth por Supabase Auth completamente

**Problema:** O `AuthContext.jsx` tem lógica complexa para verificar "public settings" do Base44 que não existe no Supabase.

**Solução:** Reescrever o `AuthContext` para usar `supabase.auth.onAuthStateChange` (mais simples e reativo).

**Prioridade:** 🔴 Alta

### 3. Adicionar confirmação antes de exclusões

**Problema:** Botões de exclusão (lixeira) no admin não pedem confirmação. Uma exclusão é permanente.

**Solução:** Adicionar `AlertDialog` (já existe em `src/components/ui/alert-dialog.jsx`) antes de `deleteMutation.mutate()`.

**Prioridade:** 🟡 Média

### 4. Implementar soft delete

**Problema:** Registros excluídos somem permanentemente. Se o admin excluir um item do portfólio por engano, não há como recuperar.

**Solução:** Adicionar campo `deleted_at TIMESTAMPTZ` nas tabelas. As queries filtram `deleted_at IS NULL`. Uma funcionalidade de "Lixeira" no admin pode restaurar registros.

**Prioridade:** 🟡 Média

### 5. Limpeza de arquivos órfãos no Storage

**Problema:** Quando um registro é excluído, as imagens associadas no Supabase Storage não são removidas — ficam órfãs consumindo espaço.

**Solução:** 
- **Opção A:** Edge function no Supabase que escuta `DELETE` nas tabelas e remove os arquivos do Storage.
- **Opção B:** Cron job que periodicamente lista arquivos órfãos e os remove.
- **Opção C:** No frontend, antes de excluir o registro, chamar a API de Storage para remover os arquivos.

**Prioridade:** 🟡 Média

### 6. Validação de formulários com Zod

**Problema:** Validação é feita manualmente (ex: `!form.title || !form.slug`). É frágil e repetitiva.

**Solução:** O projeto já tem `zod` e `react-hook-form` instalados. Migrar os formulários para `react-hook-form` com schemas Zod traria:
- Validação declarativa.
- Mensagens de erro automáticas.
- Menos boilerplate.

**Prioridade:** 🟡 Média

### 7. Separação de buckets no Storage

**Problema:** Tudo vai para o bucket `media`. Políticas de RLS permitem upload público (para depoimentos/anamnese), o que é um risco de segurança — qualquer um pode fazer upload de qualquer coisa.

**Solução:** Separar em:
- `media` (admin only) — fotos de portfólio, produtos, cuidados, páginas.
- `public-uploads` (público) — fotos/áudio de depoimentos, assinaturas de anamnese.
- Adicionar validação de tipo de arquivo (aceitar apenas image/* e audio/*).
- Adicionar limite de tamanho.

**Prioridade:** 🟡 Média

### 8. Skeleton loaders em vez de spinners

**Problema:** Durante o carregamento, é mostrado um spinner simples. Isso causa layout shift quando os dados chegam.

**Solução:** Usar `Skeleton` (já existe em `src/components/ui/skeleton.jsx`) para mostrar o "shape" do conteúdo enquanto carrega. Melhora a percepção de performance.

**Prioridade:** 🟢 Baixa

### 9. Tipagem com TypeScript

**Problema:** O projeto é JavaScript puro (JSX). Não há verificação de tipos, o que facilita bugs.

**Solução:** Migrar gradualmente para TypeScript (.tsx). Começar pelos services (que têm interfaces bem definidas) e pelos componentes mais críticos. O `jsconfig.json` já oferece algum IntelliSense, mas TS seria mais robusto.

**Prioridade:** 🟢 Baixa (impacto alto, esforço alto)

### 10. Testes automatizados

**Problema:** Não há testes. Mudanças podem quebrar funcionalidades sem aviso.

**Solução:** 
- **Unit tests:** Jest ou Vitest para services e utilitários.
- **Component tests:** React Testing Library para componentes.
- **E2E tests:** Playwright ou Cypress para fluxos críticos (login, CRUD, depoimento).

**Prioridade:** 🟡 Média

### 11. Realtime subscriptions

**Problema:** Quando o admin aprova um depoimento, a página pública não atualiza em tempo real — precisa de refresh.

**Solução:** O Supabase suporta Realtime. Usar `supabase.channel().on('postgres_changes', ...)`. O Base44 já tinha `subscribe`, mas não está sendo usado. Implementar para depoimentos e páginas institucionais.

**Prioridade:** 🟢 Baixa

### 12. Otimização de imagens

**Problema:** Imagens são servidas no tamanho original do upload. A compressão no frontend ajuda, mas não é ideal.

**Solução:** 
- Usar `next/image` (se migrar para Next.js) ou um service de otimização.
- Ou gerar variações (thumbnail, medium, large) no upload via edge function.
- Ou usar um CDN com transformação on-the-fly (ex: Cloudinary, ImageKit).

**Prioridade:** 🟢 Baixa

### 13. SEO

**Problema:** O app é uma SPA (Single Page Application). Motores de busca veêm apenas um HTML vazio com `<div id="root"></div>`. Conteúdo dinâmico não é indexado.

**Solução:**
- **Mínimo:** Adicionar meta tags (Open Graph, description) no `index.html`.
- **Ideal:** Migrar para SSR (Next.js ou Remix) ou usar prerendering (ex: `vite-plugin-prerender`).
- Adicionar `react-helmet` para meta tags dinâmicas por página.

**Prioridade:** 🟡 Média (se SEO for importante para o negócio)

### 14. Paginação e infinite scroll

**Problema:** Listas (portfólio, produtos, depoimentos) carregam todos os registros de uma vez. Se houver centenas de itens, a performance decai.

**Solução:** Implementar paginação (via `limit` + `offset` do Supabase) ou infinite scroll (com `IntersectionObserver`).

**Prioridade:** 🟢 Baixa (até o volume de dados crescer)

### 15. Tratamento de erros global

**Problema:** Erros de mutations são propagados sem catch (por design do projeto). Se uma mutation falha, o erro aparece no console, mas o usuário não vê feedback.

**Solução:** 
- Adicionar `onError` nos mutations com `toast({ variant: 'destructive', title: 'Erro ao salvar' })`.
- Ou criar um wrapper de mutation que automaticamente mostra toast em erro.

**Prioridade:** 🟡 Média

### 16. Extração de strings para i18n

**Problema:** Todos os textos (botões, labels, mensagens) estão hardcoded em português no JSX.

**Solução:** Extrair para arquivos de tradução (`locales/pt.json`, `locales/en.json`) e usar `react-i18next`. Permite futura internacionalização.

**Prioridade:** 🟢 Baixa (a menos que haja demanda por multi-idioma)

### 17. Documentação inline (JSDoc)

**Problema:** Services têm comentários explicando a abstração, mas componentes e funções não têm documentação de API.

**Solução:** Adicionar JSDoc nos services (documentando parâmetros e retornos) e nos componentes (documentando props). Facilita o onboarding de novos desenvolvedores.

**Prioridade:** 🟢 Baixa

### 18. CI/CD

**Problema:** Não há pipeline de CI/CD. O deploy é manual.

**Solução:** Configurar GitHub Actions:
- On PR: rodar `lint` + `build` + testes.
- On merge para main: deploy automático para Vercel/Netlify.

**Prioridade:** 🟡 Média

---

## Resumo

| Aspecto | Avaliação | Nota |
|---|---|---|
| **Separação de responsabilidades** | ⭐⭐⭐⭐⭐ | Camadas bem definidas, services isolam backend |
| **Manutenibilidade** | ⭐⭐⭐⭐ | Fácil de navegar, componentes pequenos; falta testes |
| **Escalabilidade** | ⭐⭐⭐⭐ | Padrão factory permite adicionar entidades facilmente |
| **Consistência visual** | ⭐⭐⭐⭐⭐ | Design system shadcn/ui + tokens centralizados |
| **Segurança** | ⭐⭐⭐ | RLS bem definida; bucket público é um risco |
| **Performance** | ⭐⭐⭐⭐ | React Query para cache; compressão de imagens; falta lazy loading |
| **Acessibilidade** | ⭐⭐⭐⭐ | Radix UI por baixo; faltaria audit completa |
| **Testes** | ⭐ | Nenhum teste automatizado |
| **Documentação** | ⭐⭐⭐⭐ | Schema SQL, DATA_MAPPING, APP_FLOW, este arquivo; falta JSDoc |
| **Migração (preparo)** | ⭐⭐⭐⭐⭐ | Arquitetura pronta para troca de backend |

---

*Documento gerado em 2026-07-07. Para detalhes de fluxos de usuário, consulte `src/APP_FLOW.md`. Para o guia de migração passo a passo, consulte `EXPORT_GUIDE.md`.*