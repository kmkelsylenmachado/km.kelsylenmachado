const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# Estrutura do Projeto — KM Kelsylen Machado

Documentação técnica completa da arquitetura, fluxos e dependências do projeto.

---

## Páginas

### Páginas públicas

| Página | Rota | Arquivo | Descrição |
|---|---|---|---|
| Home | `/` | `src/pages/Home.jsx` | Página inicial com hero, navegação e previews |
| Portfolio | `/portfolio` | `src/pages/Portfolio.jsx` | Galeria filtrável de trabalhos |
| Disponíveis | `/disponiveis` | `src/pages/Disponiveis.jsx` | Catálogo de artes disponíveis para reserva |
| Loja | `/loja` | `src/pages/Loja.jsx` | Ateliê de peças autorais com WhatsApp |
| Cuidados | `/cuidados` | `src/pages/Cuidados.jsx` | Conteúdo de cuidados pré/pós tatuagem |
| Depoimentos | `/depoimentos` | `src/pages/Depoimentos.jsx` | Feed de depoimentos + formulário |
| Pagina | `/pagina/:slug` | `src/pages/Pagina.jsx` | Página institucional dinâmica (Sobre Mim, Anamnese, etc.) |
| Contatos | `/contatos` | `src/pages/Contatos.jsx` | Página de links/contatos (estilo Linktree) |

### Páginas de autenticação

| Página | Rota | Arquivo | Descrição |
|---|---|---|---|
| Login | `/login` | `src/pages/Login.jsx` | Login com e-mail/senha ou Google |
| Register | `/register` | `src/pages/Register.jsx` | Registro com OTP |
| ForgotPassword | `/forgot-password` | `src/pages/ForgotPassword.jsx` | Solicitar reset de senha |
| ResetPassword | `/reset-password` | `src/pages/ResetPassword.jsx` | Redefinir senha com token |

### Páginas administrativas (protegidas)

| Página | Rota | Arquivo | Descrição |
|---|---|---|---|
| AdminDashboard | `/admin` | `src/pages/admin/AdminDashboard.jsx` | Painel principal com cards de navegação |
| AdminSettings | `/admin/configuracoes` | `src/pages/admin/AdminSettings.jsx` | Editar perfil, bio, Instagram, WhatsApp |
| AdminPortfolio | `/admin/portfolio` | `src/pages/admin/AdminPortfolio.jsx` | CRUD de itens do portfólio |
| AdminDisponiveis | `/admin/disponiveis` | `src/pages/admin/AdminDisponiveis.jsx` | CRUD de artes disponíveis |
| AdminLoja | `/admin/loja` | `src/pages/admin/AdminLoja.jsx` | CRUD de produtos do ateliê |
| AdminCuidados | `/admin/cuidados` | `src/pages/admin/AdminCuidados.jsx` | CRUD de conteúdo de cuidados |
| AdminDepoimentos | `/admin/depoimentos` | `src/pages/admin/AdminDepoimentos.jsx` | Aprovar/rejeitar depoimentos |
| AdminPaginas | `/admin/paginas` | `src/pages/admin/AdminPaginas.jsx` | CRUD de páginas institucionais |
| AdminPaginaEditor | `/admin/paginas/nova` `/admin/paginas/:id` | `src/pages/admin/AdminPaginaEditor.jsx` | Editor de páginas com blocos |
| AdminContatos | `/admin/contatos` | `src/pages/admin/AdminContatos.jsx` | CRUD de links/contatos |

### Outras páginas

| Página | Rota | Arquivo | Descrição |
|---|---|---|---|
| PageNotFound | `*` | `src/lib/PageNotFound.jsx` | Página 404 |

---

## Componentes

### Layout

| Componente | Arquivo | Descrição |
|---|---|---|
| Layout | `src/components/Layout.jsx` | Wrapper com Header + Outlet + Footer |
| Header | `src/components/Header.jsx` | Header fixo com logo e botão voltar |
| Footer | `src/components/Footer.jsx` | Footer com redes sociais (7 cliques na estrela → /admin) |
| BottomNav | `src/components/BottomNav.jsx` | Navegação inferior mobile (não usado ativamente) |

### Home

| Componente | Arquivo | Descrição |
|---|---|---|
| HeroSection | `src/components/home/HeroSection.jsx` | Foto de perfil + nome + bio + Instagram |
| NavigationButtons | `src/components/home/NavigationButtons.jsx` | Grid de botões de navegação |
| PortfolioPreview | `src/components/home/PortfolioPreview.jsx` | Preview de 2 itens do portfólio |
| AvailablePreview | `src/components/home/AvailablePreview.jsx` | Preview de 2 artes disponíveis |
| ShopPreview | `src/components/home/ShopPreview.jsx` | Preview de 2 produtos do ateliê |

### Admin

| Componente | Arquivo | Descrição |
|---|---|---|
| AdminNav | `src/components/admin/AdminNav.jsx` | Navegação do painel admin + logout |
| ImageUpload | `src/components/admin/ImageUpload.jsx` | Upload de imagem única (com compressão) |

### Testimonials

| Componente | Arquivo | Descrição |
|---|---|---|
| TestimonialForm | `src/components/testimonials/TestimonialForm.jsx` | Formulário de depoimento (nome, nota, texto, fotos, áudio) |
| TestimonialCard | `src/components/testimonials/TestimonialCard.jsx` | Card de depoimento com expandir/lightbox |
| StarRating | `src/components/testimonials/StarRating.jsx` | Seletor de estrelas (1-5) |
| MultiImageUpload | `src/components/testimonials/MultiImageUpload.jsx` | Upload de múltiplas imagens (até 5) |

### Reutilizáveis

| Componente | Arquivo | Descrição |
|---|---|---|
| StarSymbol | `src/components/StarSymbol.jsx` | Imagem da estrela de 8 pontas |
| SectionDivider | `src/components/SectionDivider.jsx` | Divisor com estrela central |
| WhatsAppButton | `src/components/WhatsAppButton.jsx` | Botão que abre WhatsApp com mensagem |
| ImageCarousel | `src/components/ImageCarousel.jsx` | Carousel de imagens com touch/swipe |
| ExpandableText | `src/components/ExpandableText.jsx` | Texto com "Ler mais/menos" |
| BackToHome | `src/components/BackToHome.jsx` | Link "Início" com seta |
| SortFilter | `src/components/SortFilter.jsx` | Filtro de ordenação (Drawer) + função `sortItems()` |
| DrawerSelect | `src/components/DrawerSelect.jsx` | Select em formato drawer (bottom sheet) |
| ScrollToTop | `src/components/ScrollToTop.jsx` | Scroll para topo ao trocar de rota (não importado ativamente) |

### Páginas Institucionais

| Componente | Arquivo | Descrição |
|---|---|---|
| BlockRenderer | `src/components/paginas/BlockRenderer.jsx` | Renderiza um bloco de conteúdo (título, texto, imagens) |
| PaginaBlockEditor | `src/components/paginas/PaginaBlockEditor.jsx` | Editor de blocos com reordenação (admin) |
| DynamicIcon | `src/components/paginas/DynamicIcon.jsx` | Mapeia nomes de ícones para componentes lucide-react |

### Autenticação

| Componente | Arquivo | Descrição |
|---|---|---|
| ProtectedRoute | `src/components/ProtectedRoute.jsx` | Guarda de rota: verifica auth antes de renderizar |
| AuthLayout | `src/components/AuthLayout.jsx` | Layout das páginas de login/registro |
| GoogleIcon | `src/components/GoogleIcon.jsx` | Ícone SVG do Google |
| UserNotRegisteredError | `src/components/UserNotRegisteredError.jsx` | Tela de erro de usuário não registrado |

### UI (shadcn/ui)

Todos os componentes shadcn estão em `src/components/ui/`. Inclui: button, input, label, textarea, dialog, select, checkbox, alert-dialog, toast, toaster, drawer, badge, card, tabs, accordion, etc.

---

## Services

### Camada de abstração

| Service | Arquivo | Descrição | Entidade Base44 |
|---|---|---|---|
| baseEntityService | `src/services/baseEntityService.js` | Factory CRUD genérica | — |
| authService | `src/services/authService.js` | Autenticação | — |

### Services de domínio

| Service | Arquivo | Entidade | Tabela Supabase (sugerida) |
|---|---|---|---|
| portfolioService | `src/services/portfolioService.js` | PortfolioItem | portfolio_items |
| availableArtService | `src/services/availableArtService.js` | AvailableArt | available_arts |
| productService | `src/services/productService.js` | ShopProduct | shop_products |
| testimonialService | `src/services/testimonialService.js` | Testimonial | testimonials |
| siteSettingsService | `src/services/siteSettingsService.js` | SiteSettings | site_settings |
| careContentService | `src/services/careContentService.js` | CareContent | care_contents |
| institutionPageService | `src/services/institutionPageService.js` | InstitutionPage | institution_pages |
| linkItemService | `src/services/linkItemService.js` | LinkItem | link_items |

### Barrel export

`src/services/index.js` re-exporta todos os services, permitindo:
```js
import { portfolioService, authService } from '@/services';
```

---

## Configurações

| Arquivo | Descrição |
|---|---|
| `src/config/appConfig.js` | Identidade do site, contato, redes sociais, credenciais Supabase, helper WhatsApp |
| `src/config/assets.js` | URLs de imagens estáticas centralizadas |
| `src/index.css` | Design tokens (CSS variables) + Tailwind |
| `tailwind.config.js` | Config do Tailwind (cores, fontes, animações) |
| `vite.config.js` | Config do Vite + alias `@` |
| `jsconfig.json` | Config do TypeScript para IDE (alias `@`) |
| `postcss.config.js` | PostCSS (autoprefixer + tailwind) |
| `eslint.config.js` | Config do ESLint |
| `components.json` | Config do shadcn/ui |

---

## Hooks

| Hook | Arquivo | Descrição |
|---|---|---|
| useAuth | `src/lib/AuthContext.jsx` | Context hook para estado de autenticação |
| useToast | `src/components/ui/use-toast.jsx` | Hook para notificações toast (shadcn) |
| use-mobile | `src/hooks/use-mobile.jsx` | Detecta se é mobile (shadcn) |

---

## Entidades (Base44)

Schemas em `base44/entities/`:

| Entidade | Arquivo | Campos principais | RLS |
|---|---|---|---|
| PortfolioItem | `base44/entities/PortfolioItem.jsonc` | title, description, category, image_urls, featured, order | Admin write / Public read |
| AvailableArt | `base44/entities/AvailableArt.jsonc` | title, description, price, image_url, category, available, featured, order | Admin write / Public read |
| ShopProduct | `base44/entities/ShopProduct.jsonc` | title, description, price, image_urls, category, status, order | Admin write / Public read |
| Testimonial | `base44/entities/Testimonial.jsonc` | client_name, rating, text, image_urls, audio_url, service, published, verified | Public create / Admin update+delete |
| SiteSettings | `base44/entities/SiteSettings.jsonc` | profile_photo, artist_name, bio, instagram_url, whatsapp_number | Admin write / Public read |
| CareContent | `base44/entities/CareContent.jsonc` | section, title, subtitle, content, image_url, order | Admin write / Public read |
| InstitutionPage | `base44/entities/InstitutionPage.jsonc` | title, subtitle, short_description, blocks_data, cover_image, button_text, button_url, button_new_tab, status, menu_order, slug | Admin write / Public read |
| LinkItem | `base44/entities/LinkItem.jsonc` | title, description, icon, image_url, url, order, visible | Admin write / Public read |

---

## Dependências entre arquivos

### Árvore de dependências (simplificada)

```
App.jsx
├── @/lib/AuthContext (AuthProvider, useAuth)
├── @/lib/query-client (QueryClientProvider)
├── @/components/ui/toaster (Toaster)
├── @/components/ProtectedRoute
├── @/components/UserNotRegisteredError
├── @/components/Layout → Header, Footer
├── @/pages/Home → services, HeroSection, NavigationButtons, PortfolioPreview, AvailablePreview, ShopPreview
├── @/pages/Portfolio → services, BackToHome, ImageCarousel, ExpandableText
├── @/pages/Disponiveis → services, WhatsAppButton, SortFilter, BackToHome, ExpandableText
├── @/pages/Loja → services, WhatsAppButton, SortFilter, BackToHome, ImageCarousel, ExpandableText
├── @/pages/Cuidados → services, BackToHome
├── @/pages/Depoimentos → services, BackToHome, TestimonialForm, TestimonialCard
├── @/pages/Login → base44Client (migrar)
├── @/pages/Register → base44Client (migrar)
├── @/pages/ForgotPassword → base44Client (migrar)
├── @/pages/ResetPassword → base44Client (migrar)
├── @/pages/admin/* → services, AdminNav, ImageUpload/MultiImageUpload
└── @/lib/PageNotFound → base44Client (migrar)

Services:
├── baseEntityService → base44Client (migrar para supabaseClient)
├── authService → base44Client (migrar para supabaseClient)
└── supabaseUpload → supabaseClient ✅
```

---

## Fluxo de navegação

```
/ (Home)
├── /portfolio
├── /disponiveis
├── /loja
├── /cuidados
├── /depoimentos
├── /login → /admin (após login)
├── /register → OTP → /admin (após verificar)
├── /forgot-password → /reset-password
└── /admin (protegido)
    ├── /admin/configuracoes
    ├── /admin/portfolio
    ├── /admin/disponiveis
    ├── /admin/loja
    ├── /admin/cuidados
    └── /admin/depoimentos
```

### Acesso ao admin

1. Footer → clicar 7x na estrela → `/admin`
2. Se não autenticado → redirect `/login`
3. Após login → `/admin`

---

## Fluxo de dados

### Leitura

```
Componente (useQuery)
    │ queryKey: ['portfolio-featured']
    │ queryFn: portfolioService.filter({ featured: true }, '-created_date', 3)
    ▼
Service (portfolioService)
    │ createEntityService('PortfolioItem').filter(query, sort, limit)
    ▼
baseEntityService
    │ db.entities.PortfolioItem.filter(...)
    ▼
base44Client → SDK → API Base44
    │
    ▼
Retorna array de itens → React Query cache → Component renderiza
```

### Escrita

```
Componente (useMutation)
    │ mutationFn: portfolioService.update(id, data)
    ▼
Service → baseEntityService → base44Client → API
    │
    ▼
onSuccess: queryClient.invalidateQueries(['portfolio-*'])
    │
    ▼
React Query refaz queries afetadas → UI atualiza
```

---

## Fluxo de autenticação

```
App.jsx
└── AuthProvider (wraps everything)
    │
    ├── useEffect: checkAppState()
    │   ├── Busca public settings da plataforma (Base44)
    │   ├── Se tem token: checkUserAuth()
    │   │   └── db.auth.me() → setUser / setIsAuthenticated
    │   └── Se não tem token: marca como não autenticado
    │
    └── Context value: { user, isAuthenticated, isLoadingAuth, authChecked, ... }

ProtectedRoute
└── useAuth()
    ├── isLoadingAuth || !authChecked → <Fallback />
    ├── authError → <UserNotRegisteredError /> ou <Navigate to="/login" />
    ├── !isAuthenticated → <Navigate to="/login" />
    └── isAuthenticated → <Outlet />

Login.jsx
└── db.auth.loginViaEmailPassword(email, password)
    └── window.location.href = "/admin" (hard redirect)
```

---

## Fluxo de upload

```
Usuário seleciona arquivo no input
    │
    ▼
compressImage(file)
    │ Redimensiona para max 1600px
    │ Converte para JPEG qualidade 85%
    │ Retorna File otimizado
    ▼
uploadToSupabase(compressedFile)
    │ Gera nome: `${timestamp}-${random}.${ext}`
    │ Define pasta: images/ ou audio/
    │ supabase.storage.from('media').upload(path, file)
    │ Obtém URL pública
    ▼
Retorna URL pública → salva no campo da entity (ex: image_url, image_urls[])
```

### Componentes de upload

| Componente | Tipo | Usado em |
|---|---|---|
| ImageUpload | Imagem única | AdminDisponiveis, AdminCuidados, AdminSettings (profile_photo) |
| MultiImageUpload | Múltiplas (até 5) | AdminPortfolio, AdminLoja, TestimonialForm |
| TestimonialForm | Áudio (além de imagens) | Depoimentos |

---

## Fluxo de WhatsApp

Todas as URLs de WhatsApp são geradas por `appConfig.getWhatsAppUrl(message)`:

```
https://wa.me/{whatsappNumber}?text={encodedMessage}
```

| Componente | Mensagem |
|---|---|
| NavigationButtons | "Olá! Gostaria de solicitar um orçamento." |
| WhatsAppButton | Personalizada por item (título, descrição, preço) |
| Footer | "Olá!" |

---

## Design System

### Cores (CSS variables em `src/index.css`)

| Token | Valor | Uso |
|---|---|---|
| `--background` | `0 0% 0%` (preto) | Fundo |
| `--foreground` | `0 0% 100%` (branco) | Texto |
| `--primary` | `14 96% 38%` (vermelho `#C03101`) | Cor de marca |
| `--card` | `0 0% 5%` | Cards |
| `--border` | `0 0% 15%` | Bordas |

### Fontes

| Token | Fonte | Uso |
|---|---|---|
| `--font-heading` | EB Garamond (serif) | Títulos |
| `--font-body` | Quicksand (sans-serif) | Corpo de texto |
| `--font-display` | EB Garamond | Display |

### Dark mode

O tema é escuro por padrão (`:root` = dark values). `main.jsx` sincroniza a classe `.dark` com a preferência do sistema.