const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# Checklist de Independência — KM Kelsylen Machado

Status da migração para remover completamente a dependência da db.

Legenda: ✅ Concluído | ⬜ Pendente | 🔄 Parcial

---

## Alta Prioridade — Bloqueia o funcionamento sem a plataforma

### Infraestrutura de build
- ✅ Alias `@` configurado em `vite.config.js` (não depende do plugin)
- ⬜ Remover `@base44/vite-plugin` do `vite.config.js`
- ⬜ Remover `@base44/sdk` e `@base44/vite-plugin` do `package.json`

### Banco de dados
- ✅ Service layer abstraída (`baseEntityService.js`)
- ✅ Todos os services delegam para `baseEntityService`
- ⬜ Criar tabelas no Supabase (baseadas em `base44/entities/*.jsonc`)
- ⬜ Configurar RLS nas tabelas Supabase
- ⬜ Reescrever `baseEntityService.js` com implementação Supabase
- ⬜ Testar todos os services (list, filter, get, create, update, delete)
- ⬜ Validar filtros complexos (`{ featured: true }`, `{ available: true }`, `{ published: true }`)
- ⬜ Validar sorting (`-created_date`, `order`)

### Autenticação
- ✅ `authService.js` abstraído
- ⬜ Reescrever `authService.js` com Supabase Auth
- ⬜ Reescrever `AuthContext.jsx` (remover `createAxiosClient`, `appParams`, chamadas a `/api/apps/public`)
- ⬜ Reescrever `Login.jsx` (`signInWithPassword`)
- ⬜ Reescrever `Register.jsx` (`signUp` — decidir sobre fluxo OTP)
- ⬜ Reescrever `ForgotPassword.jsx` (`resetPasswordForEmail`)
- ⬜ Reescrever `ResetPassword.jsx` (`updateUser` com hash do Supabase)
- ⬜ Reescrever `PageNotFound.jsx` (`supabase.auth.getUser()`)
- ⬜ Configurar Auth Providers no Supabase (Google OAuth)
- ⬜ Testar login e-mail/senha
- ⬜ Testar login Google
- ⬜ Testar registro
- ⬜ Testar recuperação de senha
- ⬜ Testar logout
- ⬜ Testar ProtectedRoute

### Arquivos a remover
- ⬜ Remover `src/api/base44Client.js`
- ⬜ Remover `src/lib/app-params.js`
- ⬜ Remover `base44/` (config.jsonc + entities/)
- ⬜ Remover variáveis Base44 do `.env`

---

## Média Prioridade — Boas práticas e limpeza

### Variáveis de ambiente
- ✅ `.env.example` criado
- ✅ Credenciais Supabase com fallback em `appConfig.js`
- ⬜ Criar `.env` local com credenciais reais
- ⬜ Remover credenciais hardcoded de `appConfig.js` (após `.env` funcionando)
- ⬜ Adicionar `.env` ao `.gitignore` (verificar)

### Assets
- ✅ Imagens migradas de `media.db.com` para `public/images/`
- ✅ URLs centralizadas em `src/config/assets.js`
- ✅ Favicon atualizado em `index.html`
- ⬜ `manifest.json` referenciado em `index.html` mas não encontrado em `public/` (criar ou remover referência)

### Configuração
- ✅ `appConfig.js` centraliza contato, redes sociais, Supabase
- ✅ `assets.js` centraliza imagens
- ✅ WhatsApp helper (`getWhatsAppUrl`) em `appConfig.js`
- ⬜ Mover `appConfig.supabase` para usar apenas `.env` (remover fallbacks hardcoded)

### Código
- ✅ Nenhuma URL `media.db.com` no código
- ✅ Nenhuma URL hardcoded de WhatsApp/Instagram (usa `appConfig`)
- ⬜ Padronizar imports: alguns usam `../` relativos, outros `@/` (não quebra, mas é inconsistente)
- ⬜ Corrigir `jsconfig.json`: inclui `src/Layout.jsx` que não existe (deveria ser `src/components/Layout.jsx`)

### Dependências desnecessárias
- ⬜ Avaliar remoção de pacotes não utilizados: `@hello-pangea/dnd`, `@hookform/resolvers`, `@stripe/*`, `canvas-confetti`, `html2canvas`, `jspdf`, `next-themes`, `react-hot-toast`, `react-leaflet`, `react-markdown`, `react-quill`, `react-resizable-panels`, `recharts`, `sonner`, `three`, `moment`
- ⬜ Manter: `react-hook-form`, `date-fns`, `react-day-picker`, `zod`, `cmdk`, `embla-carousel-react`, `input-otp`, `vaul` (usados por shadcn/ui)

---

## Baixa Prioridade — Polimento

### PWA
- ✅ `manifest.json` criado
- ⬜ Adicionar ícones em múltiplos tamanhos (192x192, 512x512)
- ⬜ Configurar Service Worker (opcional)

### SEO
- ✅ `<title>` definido em `index.html`
- ✅ `<meta viewport>` presente
- ⬜ Adicionar `<meta name="description">`
- ⬜ Adicionar Open Graph tags (`og:title`, `og:description`, `og:image`)
- ⬜ Adicionar canonical URL

### Acessibilidade
- 🔄 Maioria dos componentes tem `alt` e `aria-label`
- ⬜ Revisar contraste de cores em todos os estados
- ⬜ Adicionar `skip-to-content` link

### Performance
- ✅ Compressão de imagens antes do upload
- ⬜ Lazy loading de imagens (`loading="lazy"`)
- ⬜ Code splitting por rota (`React.lazy`)

### Documentação
- ✅ `README.md` criado
- ✅ `MIGRATION.md` criado
- ✅ `PROJECT_STRUCTURE.md` criado
- ✅ `TODO_INDEPENDENCE.md` criado
- ⬜ Atualizar documentação após concluir migração

---

## Resumo

| Categoria | Concluído | Pendente | Total |
|---|---|---|---|
| Alta prioridade | 4 | 25 | 29 |
| Média prioridade | 8 | 7 | 15 |
| Baixa prioridade | 4 | 9 | 13 |
| **Total** | **16** | **41** | **57** |

**Progresso: ~35% concluído**

O projeto está arquiteturalmente preparado para a migração (service layer abstraída, config centralizada, assets locais, uploads já via Supabase). Os próximos passos críticos são: criar tabelas no Supabase (incluindo `institution_pages` e `link_items`), reescrever `baseEntityService.js` e `AuthContext.jsx`, e reescrever as 4 páginas de autenticação.

> **Nota:** O campo `blocks_data` da entidade `InstitutionPage` é armazenado como JSON string. Ao criar a tabela `institution_pages` no Supabase, use `JSONB` e simplifique o `institutionPageService.js` para não serializar/desserializar manualmente.