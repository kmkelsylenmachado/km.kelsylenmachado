const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# DEVELOPER_GUIDE.md — Guia Interno do Desenvolvedor

> **Documento:** Documentação interna para onboarding de novos desenvolvedores
> **Projeto:** KM Kelsylen Machado — Portfólio de Tatuagem & Arte
> **Última atualização:** 2026-07-07
> **Stack:** React 18 + Vite + Tailwind CSS + Supabase (migração em andamento desde o Base44)
> **Audiência:** Desenvolvedor que assumirá a manutenção e evolução deste projeto

---

## Índice

1. [Visão Geral do Projeto](#1-visão-geral-do-projeto)
2. [Arquitetura](#2-arquitetura)
3. [Fluxo dos Dados](#3-fluxo-dos-dados)
4. [Fluxo dos Uploads](#4-fluxo-dos-uploads)
5. [Fluxo da Autenticação](#5-fluxo-da-autenticação)
6. [Convenções Utilizadas](#6-convenções-utilizadas)
7. [Organização das Páginas](#7-organização-das-páginas)
8. [Organização dos Services](#8-organização-dos-services)
9. [Como Criar uma Nova Página](#9-como-criar-uma-nova-página)
10. [Como Criar uma Nova Entidade](#10-como-criar-uma-nova-entidade)
11. [Como Criar um Novo Upload](#11-como-criar-um-novo-upload)
12. [Como Criar uma Nova Seção Administrativa](#12-como-criar-uma-nova-seção-administrativa)
13. [Cuidados para Não Quebrar o Layout](#13-cuidados-para-não-quebrar-o-layout)
14. [Checklist Antes de Publicar Alterações](#14-checklist-antes-de-publicar-alterações)

---

## 1. Visão Geral do Projeto

### O que é

Um site institucional e portfólio para uma tatuadora/artista visual. O site tem três grandes áreas:

1. **Site público** — qualquer visitante acessa sem login:
   - Home com hero, navegação e previews de conteúdo.
   - Portfólio de trabalhos (galeria com filtros por categoria).
   - Artes disponíveis para reserva (com botão de WhatsApp).
   - Ateliê de peças autorais (produtos com status de disponibilidade).
   - Página de cuidados pré e pós tatuagem (4 seções fixas).
   - Depoimentos de clientes (lista pública + formulário de envio com fotos e áudio).
   - Páginas institucionais dinâmicas (Sobre Mim, Anamnese) — CMS interno.
   - Página de contatos estilo Linktree.

2. **Painel administrativo** — protegido por login, role `admin`:
   - Dashboard com links para todas as seções.
   - CRUD completo para cada tipo de conteúdo.
   - Moderação de depoimentos (aprovar/rejeitar/verificar).
   - Editor de páginas institucionais com editor de blocos visual e preview ao vivo.
   - Configurações globais do site (nome, bio, foto, Instagram, WhatsApp).

3. **Formulários públicos** — visitantes anônimos podem:
   - Enviar depoimentos (ficam pendentes até aprovação do admin).
   - Preencher anamnese (formulário de saúde extenso com assinatura desenhada).

### Para quem é

A artista KM Kelsylen Machado e seus clientes. O público final é brasileiro, acessa majoritariamente pelo celular, e espera uma experiência visual elegante (tema dark, fontes serifadas para títulos).

### Estado da migração

O projeto foi iniciado no Base44 (BaaS) e está em migração para Supabase. No momento:

| Camada | Estado |
|---|---|
| UI (páginas e componentes) | 100% independente do Base44 |
| Services (abstração de dados) | Ainda delegam ao SDK Base44 — ponto único de substituição |
| Storage (upload de arquivos) | Já migrado para Supabase Storage |
| Auth | Ainda usa SDK Base44 — precisa ser reescrito |
| Schema SQL | Pronto em `schema.sql` |

**Antes de começar a desenvolver**, leia o `EXPORT_GUIDE.md` para entender o estado da migração e o `ARCHITECTURE.md` para entender a arquitetura em profundidade.

---

## 2. Arquitetura

### Camadas

O projeto segue uma arquitetura em camadas com separação estrita de responsabilidades:

```
┌─────────────────────────────────────────────────────┐
│  UI Layer — Pages + Components (React + Tailwind)   │
├─────────────────────────────────────────────────────┤
│  Service Layer — src/services/ (abstração de dados) │
├─────────────────────────────────────────────────────┤
│  Infrastructure Layer — SDK Base44 / Supabase       │
├─────────────────────────────────────────────────────┤
│  Backend (BaaS) — Base44 → migrando para Supabase   │
└─────────────────────────────────────────────────────┘
```

### Princípio fundamental

A camada de UI **nunca** fala diretamente com o backend. Tudo passa pela camada de services. Isso significa:

- Páginas e componentes importam de `@/services`, nunca de `@/api/base44Client` ou `@/lib/supabaseClient`.
- Se você precisar chamar uma API externa ou mudar o backend, mexe apenas nos services.
- Os services expõem uma interface padronizada (`list`, `filter`, `get`, `create`, `update`, `delete`) que não muda quando o backend muda.

### Estrutura de diretórios

```
src/
├── api/              # Cliente Base44 (legado — será removido)
├── components/       # Componentes React reutilizáveis
│   ├── ui/           # Design system (shadcn/ui — não editar)
│   ├── admin/        # Componentes do painel admin
│   ├── home/         # Componentes da Home
│   ├── testimonials/ # Componentes de depoimentos
│   └── paginas/      # Componentes de páginas institucionais
├── config/           # appConfig.js (negócio) + assets.js (imagens)
├── hooks/            # Hooks customizados
├── lib/              # AuthContext, supabaseClient, utils, compressImage
├── pages/            # Páginas/routing
│   └── admin/        # Páginas do painel admin
├── services/        # Camada de abstração de dados (CRITICAL)
├── utils/            # Funções utilitárias puras
├── App.jsx           # Roteador principal
├── main.jsx          # Entry point
└── index.css         # Design tokens + estilos globais
```

Para uma explicação detalhada de por que cada pasta existe, consulte `ARCHITECTURE.md`.

---

## 3. Fluxo dos Dados

### Padrão de leitura (GET)

Todas as listas são carregadas via **React Query** (`useQuery`):

```javascript
import { useQuery } from '@tanstack/react-query';
import { portfolioService } from '@/services';

const { data: items } = useQuery({
  queryKey: ['portfolio-all'],
  queryFn: () => portfolioService.list('-created_date'),
  initialData: [],
});
```

**Pontos importantes:**

1. **`queryKey`** — é um array que identifica unicamente a query. Sempre use uma string descritiva. Se a query depende de parâmetros (ex: filtro de categoria), inclua-os na key: `['portfolio', activeCategory]`.
2. **`initialData: []`** — evita `undefined` no primeiro render. A UI sempre recebe um array.
3. **`queryFn`** — chama o service. Nunca chame o backend diretamente aqui.
4. O React Query cuida do cache, refetch em background e deduplicação automaticamente.

### Padrão de mutação (POST/PUT/DELETE)

Mutações usam `useMutation` com invalidação de cache:

```javascript
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

const createMutation = useMutation({
  mutationFn: (data) => portfolioService.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['portfolio-all'] });
    queryClient.invalidateQueries({ queryKey: ['portfolio-featured'] });
  },
});
```

**Pontos importantes:**

1. **Sempre invalide as queries afetadas** no `onSuccess`. Se você criar um item, invalide a lista completa e a lista de destaques (se houver).
2. Use `isPending` no botão de salvar para desabilitar e mostrar "Salvando...".
3. **Não use try/catch** em mutations — os erros propagam para o React Query, que os expõe via `mutation.error`. (Exceção: fluxos de auth com formulários, que mostram erros inline.)

### Fluxo completo de uma listagem

```
Página monta
  → useQuery com queryKey
    → queryFn chama service.list()
      → baseEntityService chama db.entities[Name].list()
        → SDK faz HTTP request ao backend
          ← Retorna array de registros
        ← Service retorna array
      ← React Query armazena no cache
    ← Componente recebe `data` e renderiza
  ← Usuário vê a lista
```

### Fluxo completo de uma criação

```
Usuário preenche formulário
  → Clica em "Salvar"
    → createMutation.mutate(formData)
      → mutationFn chama service.create(data)
        → baseEntityService chama db.entities[Name].create(data)
          → SDK faz POST ao backend
            ← Retorna registro criado
          ← Service retorna registro
        ← Mutation completa
      → onSuccess: invalida queries relevantes
    ← React Query refaz as queries invalidadas
  ← Lista atualizada automaticamente na tela
```

### Convenções de ordenação

- `-created_date` — do mais recente para o mais antigo (padrão para listas).
- `'order'` — pelo campo `order` (para itens ordenáveis manualmente).
- `menu_order` — para páginas institucionais no menu.

### Filtros

O método `filter` recebe um objeto de match exato:

```javascript
portfolioService.filter({ featured: true }, '-created_date', 3);
// WHERE featured = true ORDER BY created_date DESC LIMIT 3
```

Para filtros mais complexos (ex: `>=`, `IN`), o `baseEntityService` atual não suporta nativamente. Na migração para Supabase, use os métodos do query builder do Supabase diretamente.

---

## 4. Fluxo dos Uploads

### Visão geral

O upload de arquivos segue este fluxo:

```
Usuário seleciona arquivo
  → compressImage() redimensiona/comprime (se for imagem)
    → uploadToSupabase() envia para o Storage
      → Supabase retorna URL pública
    ← Service recebe a URL
  ← URL é salva no campo da entidade (image_url ou image_urls)
```

### Componentes de upload

| Componente | Uso | Onde |
|---|---|---|
| `ImageUpload` | Upload de **uma** imagem (admin) | AdminPortfolio, AdminDisponiveis, AdminLoja, AdminCuidados, AdminSettings, AdminPaginaEditor, AdminContatos |
| `MultiImageUpload` | Upload de **múltiplas** imagens (até 5) | TestimonialForm, PaginaBlockEditor |
| Upload de áudio | Inline no `TestimonialForm` | Apenas depoimentos |

### Como funciona o ImageUpload

```jsx
<ImageUpload value={form.image_url} onChange={(url) => update('image_url', url)} />
```

- `value` — a URL atual da imagem (string vazia se nenhuma).
- `onChange` — callback recebe a URL após o upload completar.
- Internamente: compressão → upload → retorna URL.

### Como funciona o MultiImageUpload

```jsx
<MultiImageUpload
  value={form.image_urls}
  onChange={(urls) => update('image_urls', urls)}
  max={5}
/>
```

- `value` — array de URLs.
- `onChange` — callback recebe o array atualizado (adiciona ou remove).
- `max` — máximo de imagens permitidas.

### Compressão de imagens

O arquivo `src/lib/compressImage.js` faz:

1. Lê o arquivo como DataURL.
2. Carrega em um `<img>`.
3. Se a largura ou altura ultrapassar 1600px, redimensiona mantendo a proporção.
4. Desenha em um `<canvas>`.
5. Converte para JPEG com qualidade 0.85.
6. Se o resultado for menor que o original, usa o comprimido; senão, usa o original.
7. Retorna um `File` novo (com extensão `.jpg`).

**Importante:** A compressão é client-side (navegador). Não depende de backend.

### Upload para o Supabase

O arquivo `src/lib/supabaseUpload.js` faz:

```javascript
const ext = file.name.split('.').pop();
const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
const folder = file.type.startsWith('image/') ? 'images' : 'audio';
const path = `${folder}/${fileName}`;

const { error } = await supabase.storage
  .from(SUPABASE_BUCKET)
  .upload(path, file, { cacheControl: '3600', upsert: false });

const { data } = supabase.storage
  .from(SUPABASE_BUCKET)
  .getPublicUrl(path);

return data.publicUrl;
```

- O bucket é `media` (definido em `appConfig.supabase.bucket`).
- Imagens vão para `media/images/`, áudios para `media/audio/`.
- O nome do arquivo é único (timestamp + random).
- Retorna a **URL pública** (qualquer um pode acessar).

### Upload de áudio

Diferente das imagens, o áudio **não é comprimido**. O fluxo no `TestimonialForm`:

```javascript
const handleAudioUpload = async (e) => {
  const file = e.target.files[0];
  const file_url = await uploadToSupabase(file); // sem compressão
  setForm(p => ({ ...p, audio_url: file_url }));
};
```

Formatos aceitos: MP3, M4A, OGG, WAV (máximo 25MB, mas o limite real depende do plano do Supabase).

### Onde as URLs são armazenadas

| Campo | Tipo | Entidades |
|---|---|---|
| `image_url` | `TEXT` (string) | PortfolioItem, AvailableArt, ShopProduct, CareContent, InstitutionPage (cover_image), SiteSettings (profile_photo), LinkItem |
| `image_urls` | `TEXT[]` (array) | PortfolioItem, ShopProduct, Testimonial, InstitutionPage (dentro de blocks_data) |
| `audio_url` | `TEXT` (string) | Testimonial |
| `assinatura_url` | `TEXT` (string) | Anamnese |

### Cuidados com uploads

1. **Nunca** armazene base64 no banco. Sempre faça upload e guarde a URL.
2. **Sempre** comprima imagens antes do upload (use `compressImage`).
3. O bucket `media` é público — qualquer um pode ler os arquivos. Para arquivos sensíveis (ex: anamnese assinatura), considere um bucket privado com Signed URLs.
4. Quando um registro é excluído, os arquivos no Storage **não são removidos** automaticamente. Ficam órfãos. (Ver melhorias em `ARCHITECTURE.md`.)
5. Valide o tipo de arquivo no frontend antes do upload (ex: `accept="image/*"` no input).

---

## 5. Fluxo da Autenticação

### Visão geral

O app tem duas áreas: **pública** (sem login) e **admin** (protegida). A autenticação é gerenciada pelo `AuthContext`.

### Estado atual (Base44)

> ⚠️ Esta seção descreve o estado **atual**. Após a migração para Supabase, consulte o `EXPORT_GUIDE.md` para a implementação atualizada.

### Componentes envolvidos

| Arquivo | Responsabilidade |
|---|---|
| `src/lib/AuthContext.jsx` | Provider que gerencia estado de auth (`user`, `isAuthenticated`, `isLoadingAuth`) |
| `src/services/authService.js` | Abstração dos métodos de auth (`me`, `logout`, `redirectToLogin`, `isAuthenticated`) |
| `src/components/ProtectedRoute.jsx` | Guarda rotas admin: verifica auth, redireciona para `/login` se não autenticado |
| `src/pages/Login.jsx` | Página de login (email + senha + Google) |
| `src/pages/Register.jsx` | Página de registro (email + senha + Google, com fluxo OTP) |
| `src/pages/ForgotPassword.jsx` | Solicitação de reset de senha |
| `src/pages/ResetPassword.jsx` | Reset de senha com token da URL |

### Fluxo de login

```
Visitante acessa /admin
  → ProtectedRoute verifica useAuth()
    → AuthContext verificou sessão ao montar (checkAppState)
      → Se há token: db.auth.me() retorna o usuário
        → isAuthenticated = true, user = { id, email, role, ... }
      → Se não há token: isAuthenticated = false
  → Se não autenticado: <Navigate to="/login" replace />
    → Usuário vê a página de login
      → Digita email + senha
        → authService.login (db.auth.loginViaEmailPassword)
          → Token é definido
          → window.location.href = '/' (hard redirect)
    → AuthContext re-inicializa com o token
  → Se autenticado: <Outlet /> renderiza a página admin
```

### Fluxo de registro (com OTP)

```
Visitante acessa /register
  → Preenche email + senha + confirmação
    → authService.register({ email, password })
      → Registro NÃO loga automaticamente — usuário fica "não verificado"
      → Código OTP é enviado por email
    → Usuário é levado para etapa de verificação OTP
      → Digita o código de 6 dígitos
        → authService.verifyOtp({ email, otpCode })
          → Retorna access_token
          → setToken(token)
          → window.location.href = '/' (hard redirect)
```

> **Importante:** Nunca chame `loginViaEmailPassword` logo após `register`. Usuários não verificados terão sessão quebrada. Sempre siga o fluxo register → OTP → verifyOtp → redirect.

### Fluxo de recuperação de senha

```
Login → "Esqueci a senha"
  → ForgotPassword: digita email
    → authService.resetPasswordRequest(email)
      → Sempre mostra sucesso genérico (não revela se email existe)
  → Email é enviado com link de reset
    → Usuário clica no link → /reset-password?token=...
      → ResetPassword: lê token da URL
        → Digita nova senha + confirmação
          → authService.resetPassword({ resetToken, newPassword })
            → Redireciona para /login
```

### Fluxo de logout

```
Admin clica em "Sair" (AdminNav)
  → authService.logout()
    → db.auth.logout()
      → Limpa o token
      → Redireciona para a URL configurada
  → Usuário volta a ser anônimo
```

### Easter egg de acesso ao admin

O `Footer` tem um easter egg: clicar **7 vezes na estrela** (com intervalo de 1.5s entre cliques) redireciona para `/admin`. Isso permite que a artista acesse o painel sem mostrar um link de login no rodapé.

### Verificação de role admin

- O `AuthContext` fornece `user` que contém `role`.
- O backend (Base44/Supabase) restringe via RLS quem pode ler/escrever em cada entidade.
- A página `Pagina.jsx` verifica explicitamente `user?.role === 'admin'` para permitir preview de páginas ocultas.

### Proteção de rotas

No `App.jsx`:

```jsx
{/* Rotas públicas — sem auth */}
<Route element={<Layout />}>
  <Route path="/" element={<Home />} />
  ...
</Route>

{/* Rotas admin — protegidas */}
<Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
  <Route path="/admin" element={<AdminDashboard />} />
  ...
</Route>
```

`ProtectedRoute` usa `useAuth()` para verificar `isAuthenticated`. Se não autenticado, renderiza `unauthenticatedElement` (que redireciona para login).

---

## 6. Convenções Utilizadas

### Nomenclatura

| Item | Convenção | Exemplo |
|---|---|---|
| Arquivos de página | PascalCase | `AdminDashboard.jsx`, `Portfolio.jsx` |
| Arquivos de componente | PascalCase | `ImageUpload.jsx`, `TestimonialCard.jsx` |
| Arquivos de service | camelCase | `portfolioService.js`, `baseEntityService.js` |
| Arquivos de config | camelCase | `appConfig.js`, `assets.js` |
| Arquivos de hook | kebab-case com `use-` prefix | `use-mobile.jsx` |
| Arquivos de util | camelCase | `compressImage.js`, `supabaseUpload.js` |
| Componentes (export default) | PascalCase, mesmo nome do arquivo | `export default function ImageUpload()` |
| Variáveis de estado | camelCase | `activeCategory`, `sortBy` |
| Query keys | Array com strings kebab-case | `['portfolio-all']`, `['pagina', slug]` |
| Entidades (Base44) | PascalCase | `PortfolioItem`, `ShopProduct` |
| Tabelas (Supabase) | snake_case | `portfolio_items`, `shop_products` |
| Campos de entidade | snake_case | `image_url`, `created_date`, `menu_order` |

### Imports

- Use sempre o alias `@/` para importar de dentro de `src/`:

```javascript
// ✅ Correto
import { portfolioService } from '@/services';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';

// ❌ Errado (quebra em moves)
import { portfolioService } from '../../services';
import { Button } from '../../../components/ui/button';
```

### Exportação

- Toda página/componente exporta `default` com o mesmo nome do arquivo:

```javascript
// ImageUpload.jsx
export default function ImageUpload({ value, onChange }) { ... }
```

- Services exportam `named`:

```javascript
// portfolioService.js
export const portfolioService = createEntityService('PortfolioItem');
export default portfolioService;
```

- O barrel `src/services/index.js` reexporta tudo:

```javascript
export { portfolioService } from './portfolioService';
// ...
```

### Estilização (Tailwind CSS)

- **Sempre** use classes Tailwind literais (o build purga classes dinâmicas):

```javascript
// ✅ Correto
<div className="bg-primary text-primary-foreground hover:bg-primary/90">

// ❌ Errado (não será gerado no CSS)
<div className={`bg-${color}-500`}>
```

- Use os tokens do design system (`bg-primary`, `text-foreground`, `border-border`, etc.) — nunca cores hardcoded:

```javascript
// ✅ Correto
<div className="bg-background text-foreground">

// ❌ Errado
<div className="bg-black text-white">
<div style={{ background: '#000000' }}>
```

- Fontes: use `font-heading` (serif), `font-body` (sans-serif), `font-display`:

```jsx
<h1 className="font-heading text-4xl text-primary">
<p className="font-body text-sm text-muted-foreground">
```

- Ícones: apenas `lucide-react`, apenas ícones que existem:

```javascript
import { Instagram, ArrowLeft, Trash2 } from 'lucide-react';
```

### Tratamento de erros

- **Não use try/catch** em código de UI/mutations (a menos que seja um fluxo de auth/formulário com erro inline). Erros não capturados sobem para o React Query, que os expõe via `.error`.

- Em formulários de auth, **use try/catch** com erro inline (esse comportamento é a feature):

```javascript
try {
  await authService.login(email, password);
  window.location.href = '/';
} catch (err) {
  setError('Email ou senha inválidos');
}
```

### Animações

- Use `framer-motion` para animações de entrada:

```jsx
import { motion } from 'framer-motion';

<motion.h1
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  className="font-heading text-4xl text-primary"
>
  Título
</motion.h1>
```

- Mantenha animações sutis (duração 0.3–0.8s).
- Use `whileInView` com `viewport={{ once: true }}` para listas (anima ao entrar na viewport, uma vez).

### Responsividade

- Mobile-first: comece com classes sem prefixo (mobile), adicione `md:` e `lg:` para tablet/desktop:

```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
```

### Componentização

- Componentes com **50 linhas ou menos**.
- Cada componente em seu próprio arquivo.
- Se uma página crescer demais, extraia seções em componentes (como a Home fez com `HeroSection`, `NavigationButtons`, etc.).

---

## 7. Organização das Páginas

### Localização

- **Páginas públicas:** `src/pages/`
- **Páginas admin:** `src/pages/admin/`

### Roteamento

Todas as rotas são definidas em `src/App.jsx`:

```jsx
<Routes>
  {/* Auth */}
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password" element={<ResetPassword />} />

  {/* Públicas — com Layout (Header + Footer) */}
  <Route element={<Layout />}>
    <Route path="/" element={<Home />} />
    <Route path="/portfolio" element={<Portfolio />} />
    {/* ... */}
  </Route>

  {/* Admin — protegidas */}
  <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
    <Route path="/admin" element={<AdminDashboard />} />
    {/* ... */}
  </Route>

  <Route path="*" element={<PageNotFound />} />
</Routes>
```

### Páginas públicas (sem auth, com Layout)

| Rota | Arquivo | Função |
|---|---|---|
| `/` | `Home.jsx` | Home com hero, navegação e previews |
| `/portfolio` | `Portfolio.jsx` | Galeria de portfólio com filtros |
| `/disponiveis` | `Disponiveis.jsx` | Artes disponíveis com WhatsApp |
| `/loja` | `Loja.jsx` | Ateliê de peças com status |
| `/cuidados` | `Cuidados.jsx` | Pré e pós tatuagem (4 seções) |
| `/depoimentos` | `Depoimentos.jsx` | Lista + formulário de depoimentos |
| `/pagina/:slug` | `Pagina.jsx` | Página institucional dinâmica por slug |
| `/contatos` | `Contatos.jsx` | Links de contato (Linktree) |

### Páginas admin (protegidas, sem Layout — usam AdminNav)

| Rota | Arquivo | Função |
|---|---|---|
| `/admin` | `AdminDashboard.jsx` | Dashboard com cards para cada seção |
| `/admin/configuracoes` | `AdminSettings.jsx` | Configurações do site (nome, bio, foto, social) |
| `/admin/portfolio` | `AdminPortfolio.jsx` | CRUD de portfólio |
| `/admin/disponiveis` | `AdminDisponiveis.jsx` | CRUD de artes disponíveis |
| `/admin/loja` | `AdminLoja.jsx` | CRUD de produtos |
| `/admin/cuidados` | `AdminCuidados.jsx` | CRUD de cuidados |
| `/admin/depoimentos` | `AdminDepoimentos.jsx` | Moderação de depoimentos |
| `/admin/paginas` | `AdminPaginas.jsx` | Lista de páginas institucionais |
| `/admin/paginas/nova` | `AdminPaginaEditor.jsx` | Editor de nova página |
| `/admin/paginas/:id` | `AdminPaginaEditor.jsx` | Editor de página existente |
| `/admin/contatos` | `AdminContatos.jsx` | CRUD de links de contato |

### Layout

- Páginas **públicas** são envolvidas por `<Layout />`, que renderiza `<Header />` + `<Outlet />` + `<Footer />`.
- Páginas **admin** não usam o Layout público. Elas renderizam `<AdminNav />` internamente no topo de cada página.
- O `Header` é fixed no topo (z-50). Por isso, páginas públicas têm `pt-24` (padding-top) para não ficar embaixo do header.

### Componentes auxiliares de página

| Componente | Uso típico |
|---|---|
| `BackToHome` | Botão "Voltar" no topo de páginas internas |
| `SectionDivider` | Separador visual entre seções |
| `ScrollToTop` | Rola para o topo ao mudar de rota (deve estar no App) |

---

## 8. Organização dos Services

### Estrutura

```
src/services/
├── index.js                    # Barrel export
├── baseEntityService.js        # Factory (cria services CRUD)
├── authService.js              # Autenticação
├── portfolioService.js         # createEntityService('PortfolioItem')
├── availableArtService.js      # createEntityService('AvailableArt')
├── productService.js            # createEntityService('ShopProduct')
├── testimonialService.js        # createEntityService('Testimonial')
├── siteSettingsService.js       # createEntityService('SiteSettings')
├── careContentService.js       # createEntityService('CareContent')
├── institutionPageService.js   # createEntityService('InstitutionPage') + serialização
└── linkItemService.js          # createEntityService('LinkItem')
```

### Interface padronizada

Todos os services de entidade expõem os mesmos métodos:

```javascript
{
  list(sort, limit),           // Lista todos (opcional: ordenação e limite)
  filter(query, sort, limit),  // Filtra por match exato
  get(id),                     // Busca por ID
  create(data),                // Cria novo registro
  update(id, data),             // Atualiza por ID
  delete(id),                  // Exclui por ID
  bulkCreate(items),           // Cria múltiplos
  updateMany(query, update),   // Atualiza múltiplos que casam com a query
  deleteMany(query),           // Exclui múltiplos
}
```

### Service especial: institutionPageService

O `InstitutionPage` tem um campo `blocks_data` que é uma **string JSON**. O service faz serialização/deserialização transparente:

- **Leitura:** converte `blocks_data` (string) → `blocks` (array de objetos).
- **Escrita:** converte `blocks` (array) → `blocks_data` (string JSON).
- Método extra: `getBySlug(slug)` — busca por slug.

Isso permite que `BlockRenderer` e `PaginaBlockEditor` trabalhem com arrays de blocos nativamente.

### Service especial: authService

Expõe:

```javascript
{
  me(),                        // Usuário atual
  logout(redirectUrl),         // Encerra sessão e redireciona
  redirectToLogin(nextUrl),    // Redireciona para login
  isAuthenticated(),           // Booleano
  updateMe(data),             // Atualiza dados do usuário atual
}
```

### Como os services são usados nas páginas

```javascript
// Leitura
import { useQuery } from '@tanstack/react-query';
import { portfolioService } from '@/services';

const { data: items } = useQuery({
  queryKey: ['portfolio-all'],
  queryFn: () => portfolioService.list('-created_date'),
  initialData: [],
});

// Mutação
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

const createMutation = useMutation({
  mutationFn: (data) => portfolioService.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['portfolio-all'] });
    queryClient.invalidateQueries({ queryKey: ['portfolio-featured'] });
  },
});
```

### Regras de ouro dos services

1. **Nunca** importe o cliente do backend (`base44Client` ou `supabaseClient`) diretamente em uma página. Use sempre o service.
2. **Nunca** adicione lógica de negócio nos services. Eles são apenas transporte de dados.
3. **Sempre** invalide as queries relevantes após uma mutação.
4. Se precisar de um método que não existe (ex: `filter` com operador `>=`), adicione ao `baseEntityService` para que todos os services se beneficiem.

---

## 9. Como Criar uma Nova Página

### Passo a passo

#### 1. Crie o arquivo da página

Em `src/pages/` (para pública) ou `src/pages/admin/` (para admin):

```jsx
// src/pages/NovaPagina.jsx
import React from 'react';
import { motion } from 'framer-motion';
import BackToHome from '@/components/BackToHome';

export default function NovaPagina() {
  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-4xl mx-auto">
        <BackToHome />
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl text-center text-primary mb-12"
        >
          Nova Página
        </motion.h1>

        {/* Conteúdo aqui */}
      </div>
    </div>
  );
}
```

#### 2. Registre a rota no App.jsx

Em `src/App.jsx`:

```jsx
// 1. Adicione o import no topo
import NovaPagina from './pages/NovaPagina';

// 2. Adicione a Route dentro de <Routes>
// Se for pública, dentro do <Layout>:
<Route element={<Layout />}>
  <Route path="/" element={<Home />} />
  <Route path="/nova-pagina" element={<NovaPagina />} />  {/* ← aqui */}
  ...
</Route>

// Se for admin, dentro do <ProtectedRoute>:
<Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/admin/nova-pagina" element={<AdminNovaPagina />} />  {/* ← aqui */}
  ...
</Route>
```

#### 3. (Opcional) Adicione à navegação

Se a página deve aparecer como botão na Home, edite `src/components/home/NavigationButtons.jsx`:

```javascript
const navOrder = [
  { type: 'page', slug: 'sobre-mim' },
  { type: 'static', label: 'Nova Página', path: '/nova-pagina' },  // ← aqui
  { type: 'static', label: 'Contatos', path: '/contatos' },
  // ...
];
```

Se for uma página admin, adicione ao `sections` em `AdminDashboard.jsx` e ao `navItems` em `AdminNav.jsx`.

#### 4. Carregue dados (se necessário)

```jsx
import { useQuery } from '@tanstack/react-query';
import { portfolioService } from '@/services';

export default function NovaPagina() {
  const { data: items } = useQuery({
    queryKey: ['nova-pagina-items'],
    queryFn: () => portfolioService.list('-created_date'),
    initialData: [],
  });

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>{item.title}</div>
      ))}
    </div>
  );
}
```

#### 5. Teste

- Rode `npm run dev`.
- Acesse a nova rota.
- Verifique o console (F12) — não deve haver erros.
- Teste em mobile e desktop.

---

## 10. Como Criar uma Nova Entidade

### Passo a passo

#### 1. Defina o schema da entidade

Crie um arquivo em `base44/entities/NovaEntidade.jsonc` (para referência — se ainda estiver no Base44):

```jsonc
{
  "name": "NovaEntidade",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Título"
    },
    "description": {
      "type": "string",
      "description": "Descrição"
    },
    "order": {
      "type": "number",
      "default": 0
    }
  },
  "required": ["title"],
  "rls": {
    "create": { "user_condition": { "role": "admin" } },
    "read": {},
    "update": { "user_condition": { "role": "admin" } },
    "delete": { "user_condition": { "role": "admin" } }
  }
}
```

#### 2. Crie a tabela no Supabase

Adicione ao `schema.sql`:

```sql
CREATE TABLE public.nova_entidades (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title       TEXT NOT NULL,
    description TEXT,
    "order"     NUMERIC DEFAULT 0
);

CREATE TRIGGER trg_nova_entidades_updated_at
    BEFORE UPDATE ON public.nova_entidades
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_nova_entidades_order ON public.nova_entidades("order");

ALTER TABLE public.nova_entidades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "nova_entidades_public_read"
    ON public.nova_entidades FOR SELECT
    USING (true);

CREATE POLICY "nova_entidades_admin_write"
    ON public.nova_entidades FOR ALL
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
```

Execute no SQL Editor do Supabase.

#### 3. Crie o service

Em `src/services/novaEntidadeService.js`:

```javascript
import { createEntityService } from './baseEntityService';

export const novaEntidadeService = createEntityService('NovaEntidade');
export default novaEntidadeService;
```

> **Atenção:** Se migrar para Supabase, adicione o mapeamento no `baseEntityService.js`:
> ```javascript
> const tableMap = {
>   // ...
>   NovaEntidade: 'nova_entidades',
> };
> ```

#### 4. Adicione ao barrel

Em `src/services/index.js`:

```javascript
export { novaEntidadeService } from './novaEntidadeService';
```

#### 5. Use nas páginas

```javascript
import { useQuery } from '@tanstack/react-query';
import { novaEntidadeService } from '@/services';

const { data: items } = useQuery({
  queryKey: ['nova-entidade-all'],
  queryFn: () => novaEntidadeService.list('-created_date'),
  initialData: [],
});
```

#### 6. Crie a página admin (CRUD)

Crie `src/pages/admin/AdminNovaEntidade.jsx` seguindo o padrão de `AdminPortfolio.jsx` ou `AdminCuidados.jsx` (ver seção 12).

---

## 11. Como Criar um Novo Upload

### Upload de imagem única

Use o componente `ImageUpload`:

```jsx
import ImageUpload from '@/components/admin/ImageUpload';
import { compressImage } from '@/lib/compressImage';

function MeuFormulario() {
  const [imageUrl, setImageUrl] = useState('');

  return (
    <ImageUpload value={imageUrl} onChange={setImageUrl} />
  );
}
```

O componente cuida de tudo: seleção, compressão, upload, preview e remoção.

### Upload de múltiplas imagens

Use o `MultiImageUpload`:

```jsx
import MultiImageUpload from '@/components/testimonials/MultiImageUpload';

function MeuFormulario() {
  const [images, setImages] = useState([]);

  return (
    <MultiImageUpload value={images} onChange={setImages} max={5} />
  );
}
```

### Upload de outro tipo de arquivo (ex: PDF, vídeo)

Se precisar de um tipo diferente, crie um componente seguindo o padrão do upload de áudio no `TestimonialForm`:

```jsx
import { uploadToSupabase } from '@/lib/supabaseUpload';

const handleFileUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setUploading(true);
  try {
    const file_url = await uploadToSupabase(file);
    setForm(p => ({ ...p, document_url: file_url }));
  } catch (err) {
    console.error(err);
    // mostrar erro ao usuário
  }
  setUploading(false);
  e.target.value = ''; // resetar input
};
```

```jsx
<label className="flex items-center gap-2 border border-dashed border-border rounded-md p-3 cursor-pointer hover:border-primary transition-colors">
  {uploading ? (
    <div className="w-4 h-4 border-2 border-muted border-t-primary rounded-full animate-spin" />
  ) : (
    <>
      <Upload className="w-4 h-4 text-muted-foreground" />
      <span className="text-xs text-muted-foreground font-body">Anexar arquivo</span>
    </>
  )}
  <input
    type="file"
    accept="application/pdf,video/*"
    className="hidden"
    onChange={handleFileUpload}
    disabled={uploading}
  />
</label>
```

### Regras para uploads

1. **Sempre** comprima imagens antes do upload. Use `compressImage` ou o `ImageUpload`/`MultiImageUpload` (que já fazem isso).
2. **Nunca** armazene base64 no banco. Sempre faça upload e guarde a URL.
3. **Sempre** defina `accept` no `<input>` para limitar tipos de arquivo.
4. **Sempre** mostre feedback visual durante o upload (spinner, "Enviando...").
5. **Sempre** permita remover o arquivo após o upload.
6. **Valide** o tamanho do arquivo no frontend se necessário (ex: áudio máx 25MB).

### Estrutura de pastas no Storage

O `uploadToSupabase` já organiza por tipo:

- Imagens → `media/images/{timestamp}-{random}.jpg`
- Áudios → `media/audio/{timestamp}-{random}.{ext}`

Se precisar de outras pastas (ex: `documents/`), modifique `src/lib/supabaseUpload.js`:

```javascript
const folder = file.type.startsWith('image/')
  ? 'images'
  : file.type.startsWith('audio/')
  ? 'audio'
  : file.type === 'application/pdf'
  ? 'documents'
  : 'other';
```

---

## 12. Como Criar uma Nova Seção Administrativa

### Passo a passo

#### 1. Crie a entidade e o service (ver seção 10)

#### 2. Crie a página admin

Crie `src/pages/admin/AdminNovaSecao.jsx`. Use este template (baseado em `AdminPortfolio.jsx`):

```jsx
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { novaEntidadeService } from '@/services';
import AdminNav from '@/components/admin/AdminNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ImageUpload from '@/components/admin/ImageUpload';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const emptyItem = { title: '', description: '', image_url: '', order: 0 };

export default function AdminNovaSecao() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);

  // Carrega lista
  const { data: items } = useQuery({
    queryKey: ['nova-entidade-admin'],
    queryFn: () => novaEntidadeService.list('-created_date'),
    initialData: [],
  });

  // Salvar (criar ou editar)
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editItem) {
        await novaEntidadeService.update(editItem.id, form);
      } else {
        await novaEntidadeService.create(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nova-entidade-admin'] });
      setDialogOpen(false);
    },
  });

  // Excluir
  const deleteMutation = useMutation({
    mutationFn: (id) => novaEntidadeService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nova-entidade-admin'] });
    },
  });

  const openNew = () => {
    setEditItem(null);
    setForm(emptyItem);
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      title: item.title || '',
      description: item.description || '',
      image_url: item.image_url || '',
      order: item.order || 0,
    });
    setDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-16">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-heading text-3xl text-primary">Nova Seção</h1>
          <Button onClick={openNew} className="bg-primary text-white font-body text-xs tracking-wider">
            <Plus className="w-4 h-4 mr-1" /> Novo Item
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="text-muted-foreground font-body text-center py-12">
            Nenhum item criado ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(item => (
              <div key={item.id} className="bg-card border border-border rounded-lg p-4">
                {item.image_url && (
                  <img src={item.image_url} alt={item.title} className="w-full h-40 object-cover rounded mb-3" />
                )}
                <h3 className="font-heading text-lg text-foreground mb-1">{item.title}</h3>
                <p className="font-body text-sm text-muted-foreground">{item.description}</p>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" onClick={() => openEdit(item)}>
                    <Pencil className="w-3 h-3 mr-1" /> Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteMutation.mutate(item.id)}
                  >
                    <Trash2 className="w-3 h-3 mr-1" /> Excluir
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Dialog de edição */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading text-primary">
                {editItem ? 'Editar' : 'Novo'} Item
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="font-body text-sm">Título *</Label>
                <Input
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div>
                <Label className="font-body text-sm">Descrição</Label>
                <Textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div>
                <Label className="font-body text-sm">Imagem</Label>
                <div className="mt-2">
                  <ImageUpload
                    value={form.image_url}
                    onChange={v => setForm(p => ({ ...p, image_url: v }))}
                  />
                </div>
              </div>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={!form.title || saveMutation.isPending}
                className="w-full bg-primary text-white font-body tracking-wider"
              >
                {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
```

#### 3. Registre a rota no App.jsx

```jsx
import AdminNovaSecao from './pages/admin/AdminNovaSecao';

// Dentro do <ProtectedRoute>:
<Route path="/admin/nova-secao" element={<AdminNovaSecao />} />
```

#### 4. Adicione ao dashboard do admin

Em `src/pages/admin/AdminDashboard.jsx`, adicione ao array `sections`:

```javascript
{
  icon: SomeIcon, // importe de lucide-react
  title: 'Nova Seção',
  desc: 'Descrição da nova seção administrativa',
  path: '/admin/nova-secao',
},
```

#### 5. Adicione à navegação do admin

Em `src/components/admin/AdminNav.jsx`, adicione ao array `navItems`:

```javascript
{ label: 'Nova Seção', path: '/admin/nova-secao' },
```

#### 6. Teste

- Faça login como admin.
- Acesse `/admin`.
- O card e o link na barra de navegação devem aparecer.
- Teste criar, editar e excluir.

---

## 13. Cuidados para Não Quebrar o Layout

### 1. Use os tokens do design system

**Nunca** use cores, fontes ou raios hardcoded:

```jsx
// ❌ ERRADO
<div className="bg-black text-white" style={{ borderRadius: '8px' }}>
<div className="bg-[#0a0a0a]">
<h1 style={{ fontFamily: 'Georgia' }}>

// ✅ CORRETO
<div className="bg-background text-foreground rounded-lg">
<h1 className="font-heading">
```

Os tokens estão definidos em `src/index.css` (`:root`) e mapeados em `tailwind.config.js`.

### 2. Use classes Tailwind literais

O Tailwind purga classes que não aparecem literalmente no código:

```jsx
// ❌ ERRADO (não funciona)
<div className={`bg-${color}-500`}>
const statusColor = 'text-' + status + '-400';

// ✅ CORRETO
<div className="bg-primary">
const statusColors = {
  disponivel: 'text-green-400',
  indisponivel: 'text-red-400',
  sob_encomenda: 'text-yellow-400',
};
<div className={statusColors[status]}>
```

Se precisar de classes dinâmicas baseadas em dados runtime (ex: do banco), adicione-as ao `safelist` em `tailwind.config.js`.

### 3. Padding-top nas páginas públicas

O `Header` é `fixed` no topo. Toda página pública **deve** ter `pt-24` (ou mais) no container principal, senão o conteúdo fica embaixo do header:

```jsx
// ✅ CORRETO
<div className="min-h-screen pt-24 px-6 pb-16">
```

Páginas admin não precisam disso porque o `AdminNav` é `sticky` (não fixed) e ocupa espaço no fluxo.

### 4. Use o componente BackToHome

Toda página interna pública deve ter `<BackToHome />` no topo:

```jsx
<div className="min-h-screen pt-24 px-6 pb-16">
  <div className="max-w-4xl mx-auto">
    <BackToHome />
    <h1>...</h1>
  </div>
</div>
```

### 5. Responsividade mobile-first

Sempre comece com mobile e adicione breakpoints:

```jsx
// ✅ Começa com 1 coluna (mobile), expande para 2 e 3
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

// ✅ Texto cresce em telas maiores
<h1 className="text-4xl md:text-5xl">
```

### 6. Use framer-motion com moderação

```jsx
// ✅ Animação de entrada simples
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>

// ✅ Animação ao entrar na viewport (para listas)
<motion.div
  initial={{ opacity: 0 }}
  whileInView={{ opacity: 1 }}
  viewport={{ once: true }}
  transition={{ duration: 0.5, delay: i * 0.05 }}
>
```

**Não exagere** — animações longas (> 1s) ou complexas prejudicam a UX.

### 7. Não quebre o easter egg do Footer

O `Footer` tem um easter egg: 7 cliques na estrela levam ao `/admin`. **Não remova** este comportamento — é como a artista acessa o admin sem um link visível.

### 8. Não altere os componentes shadcn/ui

Os componentes em `src/components/ui/` são gerados pela CLI do shadcn. **Não os edite** diretamente (exceto se for ajustar estilo global). Se precisar de um componente customizado, crie um novo fora de `ui/`.

### 9. Mantenha a consistência visual

| Elemento | Classe padrão |
|---|---|
| Título de página | `font-heading text-4xl md:text-5xl text-center text-primary` |
| Subtítulo | `font-body text-primary text-sm tracking-wide` |
| Texto de corpo | `font-body text-muted-foreground` |
| Card | `bg-card border border-border rounded-lg p-4` |
| Botão primário | `bg-primary text-white hover:bg-primary/90 font-body tracking-wider` |
| Botão outline | `border-primary text-primary hover:bg-primary hover:text-white` |
| Input | `bg-secondary border-border text-foreground font-body` |
| Label | `font-body text-sm` |

### 10. Cuidado com z-index

O Header é `z-50`. Modais (Dialog) usam `z-[100]` via Radix. Se adicionar algo flutuante, use `z-40` ou menos para não cobrir o header, ou `z-[100]`+ se for um overlay.

### 11. Não use `overflow-hidden` em containers com carrosséis

O `ImageCarousel` precisa de `overflow-hidden` no container pai, mas o pai do pai deve permitir que os botões do carrossel sejam clicáveis. Teste sempre.

### 12. Teste em mobile real

O design é mobile-first. Sempre teste em um celular real ou no DevTools com dimensões de smartphone (ex: 375×667). Muitos bugs de layout só aparecem em telas pequenas.

---

## 14. Checklist Antes de Publicar Alterações

### Antes de commitar

- [ ] **`npm run lint`** passa sem erros.
- [ ] **`npm run build`** completa sem erros.
- [ ] Nenhum `console.log` deixado no código (exceto em serviços com logger intencional).
- [ ] Nenhum comentário `// TODO` sem contexto.
- [ ] Imports não utilizados removidos (o ESLint acusa).
- [ ] Nenhuma referência a `@base44/sdk` ou `base44Client` em páginas/componentes (apenas em services e lib).
- [ ] Variáveis de ambiente não commitadas (`.env` está no `.gitignore`).

### Funcionalidade

- [ ] A nova funcionalidade funciona em **desktop** (Chrome, Firefox, Safari).
- [ ] A nova funcionalidade funciona em **mobile** (iOS Safari, Android Chrome).
- [ ] Estados de **loading** estão implementados (spinner/skeleton enquanto carrega).
- [ ] Estados de **vazio** estão implementados (mensagem quando não há dados).
- [ ] Estados de **erro** são tratados (pelo menos não quebram a página).
- [ ] **Mutations** invalidam as queries corretas (`onSuccess`).
- [ ] **Uploads** mostram progresso e permitem remoção.
- [ ] **Formulários** validam campos obrigatórios antes de submeter.
- [ ] Botões de **salvar** desabilitam durante o envio (`isPending`).

### Segurança

- [ ] Rotas admin estão dentro de `<ProtectedRoute>`.
- [ ] Nenhuma chave secreta (service_role, senhas) no código.
- [ ] Uploads aceitam apenas tipos de arquivo esperados (`accept` no input).
- [ ] Dados sensíveis (anamnese) não são expostos em rotas públicas.

### Layout

- [ ] Usa **tokens do design system** (`bg-primary`, `text-foreground`, etc.) — sem cores hardcoded.
- [ ] Usa classes Tailwind **literais** — sem interpolação dinâmica.
- [ ] Usa `pt-24` no container de páginas públicas (Header é fixed).
- [ ] Usa `font-heading` para títulos e `font-body` para corpo.
- [ ] Responsivo: funciona em 1 coluna (mobile), 2 (tablet), 3 (desktop).
- [ ] Não quebrou o easter egg do Footer (7 cliques → /admin).
- [ ] Não editou componentes em `src/components/ui/`.
- [ ] Animões são sutis (≤ 0.8s).

### Código

- [ ] Componentes têm **50 linhas ou menos** (se maiores, extrair sub-componentes).
- [ ] Cada componente/página em seu próprio arquivo.
- [ ] Export default com nome igual ao arquivo.
- [ ] Imports usam o alias `@/` (não relativo `../../`).
- [ ] Query keys são descritivas e únicas.
- [ ] Nomes seguem as convenções (PascalCase para componentes, camelCase para funções/variáveis).
- [ ] Não há lógica de negócio nos services (apenas transporte de dados).
- [ ] Não há chamadas diretas ao backend em páginas/componentes (sempre via service).

### Testes manuais

- [ ] Login funciona (email/senha).
- [ ] Logout funciona.
- [ ] CRUD do admin funciona (criar, editar, excluir).
- [ ] Upload de imagens funciona.
- [ ] Páginas institucionais renderizam corretamente.
- [ ] Depoimentos podem ser enviados e moderados.
- [ ] Links de WhatsApp abrem com a mensagem correta.
- [ ] Navegação entre páginas não quebra (sem 404 em rotas válidas).
- [ ] Recarregar a página (F5) em uma rota interna não quebra (SPA fallback).

### Pós-deploy

- [ ] Variáveis de ambiente de produção configuradas na hospedagem.
- [ ] Supabase Authentication URLs atualizadas para a URL de produção.
- [ ] Testou o fluxo completo em produção.
- [ ] Console do navegador (F12) não mostra erros vermelhos.
- [ ] Testou em mobile real em produção.

---

## Documentação de Referência

| Documento | Caminho | Para que serve |
|---|---|---|
| **Este arquivo** | `DEVELOPER_GUIDE.md` | Onboarding de novos desenvolvedores |
| Guia de migração | `src/EXPORT_GUIDE.md` | Passo a passo para migrar de Base44 para Supabase |
| Análise de arquitetura | `src/ARCHITECTURE.md` | Entendimento profundo da arquitetura |
| Fluxos do app | `src/APP_FLOW.md` | Documentação de todos os fluxos de usuário |
| Mapeamento de dados | `src/DATA_MAPPING.md` | Mapeamento campo-a-campo Base44 → Supabase |
| Schema SQL | `schema.sql` | Estrutura do banco no Supabase |

---

## Contatos e Suporte

- **Base44:** Para questões da plataforma Base44 (enquanto a migração não for concluída), consulte a [documentação oficial](https://docs.db.com).
- **Supabase:** Para questões do Supabase, consulte a [documentação oficial](https://supabase.com/docs).
- **Problemas do app:** Se encontrar um bug que não consegue resolver, documente os passos para reproduzir e consulte os documentos acima antes de buscar ajuda externa.

---

*Documento gerado em 2026-07-07. Mantenha este arquivo atualizado quando fizer mudanças arquiteturais significativas.*