const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# EXPORT_GUIDE.md — Guia Completo de Migração Base44 → Supabase

> **Para quem é este guia:** Um desenvolvedor que nunca usou o Base44, abrindo este projeto pela primeira vez no VS Code.
>
> **Objetivo:** Levar o projeto do estado atual (hospedado no Base44) para um ambiente 100% independente rodando sobre Supabase, pronto para deploy em produção.
>
> **Tempo estimado:** 6–10 horas.
>
> **Data de referência:** 2026-07-07

---

## Índice

1. [Exportar o ZIP](#1-exportar-o-zip)
2. [Instalar Dependências](#2-instalar-dependências)
3. [Criar o Projeto Supabase](#3-criar-o-projeto-supabase)
4. [Criar Storage](#4-criar-storage)
5. [Executar o Schema SQL](#5-executar-o-schema-sql)
6. [Configurar .env](#6-configurar-env)
7. [Migrar Autenticação](#7-migrar-autenticação)
8. [Substituir os Services](#8-substituir-os-services)
9. [Remover Base44](#9-remover-base44)
10. [Executar Localmente](#10-executar-localmente)
11. [Gerar Build](#11-gerar-build)
12. [Publicar em Produção](#12-publicar-em-produção)

---

## Pré-requisitos

Antes de começar, certifique-se de ter instalado na sua máquina:

- **Node.js** 18+ (recomendado 20+) — [nodejs.org](https://nodejs.org)
- **npm** 10+ (vem com o Node) ou **pnpm**/**yarn**
- **Git** — [git-scm.com](https://git-scm.com)
- Um editor de código (recomendado **VS Code**)
- Uma conta no **Supabase** — [supabase.com](https://supabase.com) (plano gratuito é suficiente para começar)

Verifique as versões:

```bash
node --version   # v20.x ou superior
npm --version    # 10.x ou superior
git --version
```

---

## Estado Atual do Projeto

O projeto está parcialmente migrado:

| Camada | Estado | Detalhe |
|---|---|---|
| **UI/UX** (páginas, componentes, estilos) | ✅ 100% independente | Nenhuma referência ao Base44 |
| **Services** (abstração de dados) | ⚠️ Parcial | `baseEntityService.js` ainda delega ao SDK Base44 |
| **Storage** (upload de arquivos) | ✅ Migrado | Já usa Supabase Storage via `supabaseUpload.js` |
| **Auth** (autenticação) | ⚠️ Parcial | `authService.js` e `AuthContext.jsx` usam SDK Base44 |
| **Schema SQL** | ✅ Pronto | `schema.sql` recria todas as 9 tabelas no Supabase |
| **Config** | ✅ Pronto | `appConfig.js` já lê variáveis do Supabase |

Os passos abaixo completam os ⚠️ e removem os resquícios do db.

---

## 1. Exportar o ZIP

### 1.1. Baixar o código-fonte do Base44

1. Acesse o painel do Base44: [app.db.com](https://app.db.com)
2. Faça login com a conta da artista (ou a conta que possui o app).
3. No dashboard, localize o app **"KM Kelsylen Machado"** (ou o nome do projeto).
4. Clique no app para abri-lo no editor.
5. No menu superior (ou lateral), procure pela opção **"Export"** ou **"Download Code"**.
   - Pode estar em **Settings → Export** ou em um ícone de download no header.
6. Clique em **Export as ZIP** (ou equivalente).
7. Aguarde o download do arquivo (ex: `base44-app.zip`).
8. Salve em uma pasta conhecida (ex: `~/Downloads/`).

### 1.2. Extrair o ZIP

```bash
# Navegue até a pasta onde quer o projeto
cd ~/Projetos

# Extraia o ZIP
unzip ~/Downloads/base44-app.zip -d km-kelsylen

# Entre na pasta
cd km-kelsylen
```

### 1.3. Verificar a estrutura

Após extrair, você deve ver algo como:

```
km-kelsylen/
├── src/
│   ├── pages/           # Páginas React
│   ├── components/      # Componentes reutilizáveis
│   ├── services/        # Camada de abstração de dados
│   ├── config/          # Configurações (appConfig, assets)
│   ├── lib/             # AuthContext, supabaseClient, utils
│   ├── api/             # base44Client.js (será removido)
│   └── App.jsx          # Roteador principal
├── base44/entities/     # Schemas JSON das entidades
├── public/images/       # Assets estáticos (logos, símbolos)
├── schema.sql           # Schema SQL para Supabase
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

> **Importante:** Se a exportação não trouxer `schema.sql` ou `public/images/`, você precisará recriá-los. O `schema.sql` está documentado neste repositório (já existe), e as imagens em `public/images/` são: `star-symbol.png`, `km-logo.png`, `star-divider.png`.

### 1.4. Inicializar Git (recomendado)

```bash
git init
git add -A
git commit -m "Estado inicial: projeto exportado do Base44"
```

---

## 2. Instalar Dependências

### 2.1. Instalar pacotes

```bash
npm install
```

Isso vai ler o `package.json` e instalar todas as dependências (pode levar 2–5 minutos na primeira vez).

> **Se houver erro de permissão:** use `sudo npm install --legacy-peer-deps` ou configure npm para usar um diretório local:
> ```bash
> mkdir ~/.npm-global
> npm config set prefix '~/.npm-global'
> echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
> source ~/.bashrc
> ```

### 2.2. Verificar a instalação

```bash
# Liste os pacotes instalados
npm ls --depth=0
```

Deve incluir (entre outros):
- `@base44/sdk` — SDK do Base44 (será removido depois)
- `@base44/vite-plugin` — Plugin Vite do Base44 (será removido depois)
- `@supabase/supabase-js` — Cliente Supabase (já instalado ✅)
- `react`, `react-dom`, `react-router-dom`
- `@tanstack/react-query`
- `framer-motion`, `lucide-react`
- `tailwindcss`, `tailwindcss-animate`

### 2.3. Testar o build (opcional, para validar)

```bash
npm run build
```

Se o build passar sem erros, as dependências estão corretas. (O app ainda não vai funcionar totalmente porque precisa das variáveis de ambiente, mas o build deve compilar.)

---

## 3. Criar o Projeto Supabase

### 3.1. Criar a organização e projeto

1. Acesse [supabase.com](https://supabase.com) e faça login (ou crie uma conta).
2. Clique em **New Project**.
3. Se for a primeira vez, crie uma **Organization** (ex: "KM Kelsylen" ou seu nome).
4. Preencha os dados do projeto:
   - **Name:** `km-kelsylen` (ou o nome que preferir)
   - **Database Password:** gere uma senha forte e **guarde-a** em um local seguro (gerenciador de senhas).
   - **Region:** escolha a mais próxima dos usuários (ex: `South America (São Paulo)` se o público for brasileiro).
   - **Pricing Plan:** Free (suficiente para começar; faça upgrade depois conforme tráfego).
5. Clique em **Create new project**.
6. Aguarde 2–3 minutos (o Supabase provisiona o banco).

### 3.2. Obter as credenciais

Após o projeto estar pronto:

1. Vá em **Project Settings** (ícone de engrenagem no menu inferior esquerdo).
2. Clique em **API**.
3. Anote as seguintes informações:

| Campo | Onde | Exemplo |
|---|---|---|
| **Project URL** | Project URL | `https://vkeeamtluikdiuqgykzq.supabase.co` |
| **anon public key** | Project API keys → anon public | `sb_publishable_x-0kjXLnb46YxlwcnUOhNw_y0M3_VPg` |
| **service_role key** | Project API keys → service_role | `sb_secret_x...` (guarde em segredo!) |

> ⚠️ **Nunca** exponha a `service_role key` no frontend. Ela contorna a RLS e deve ser usada apenas em backend/edge functions.

### 3.3. Configurar Autenticação

1. No menu lateral, vá em **Authentication → Providers**.
2. Verifique que **Email** está habilitado (vem ativo por padrão).
3. (Opcional) Ative **Google** como provider OAuth:
   - Clique em **Google**.
   - Siga as instruções para criar credenciais OAuth no Google Cloud Console.
   - Cole o Client ID e Client Secret.
   - Configure a Redirect URL que o Supabase fornece.
4. Vá em **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:5173` (para desenvolvimento local).
   - **Redirect URLs:** adicione `http://localhost:5173/**` e depois a URL de produção.

---

## 4. Criar Storage

O projeto usa um bucket chamado `media` para armazenar imagens e áudios.

### 4.1. Criar o bucket (via SQL)

O `schema.sql` já inclui o SQL do bucket. Você pode rodá-lo junto com o schema (Passo 5) ou criar manualmente:

**Opção A — Via Dashboard:**

1. No menu lateral, vá em **Storage**.
2. Clique em **New bucket**.
3. Nome: `media`
4. Marque **Public bucket** (para que as URLs públicas funcionem).
5. Clique em **Create bucket**.

**Opção B — Via SQL (já incluído no schema.sql):**

```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;
```

### 4.2. Configurar políticas de Storage

O `schema.sql` inclui as políticas RLS do Storage:

```sql
-- Leitura pública
CREATE POLICY "media_public_read"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'media');

-- Upload de admins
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

-- Upload público (para depoimentos e anamneses de clientes anônimos)
CREATE POLICY "media_public_upload_testimonials"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'media');
```

> ⚠️ **Segurança:** A política `media_public_upload_testimonials` permite que qualquer pessoa faça upload no bucket. Em produção, considere:
> - Usar um bucket separado `public-uploads` apenas para depoimentos/anamnese.
> - Ou usar **Signed URLs** geradas por uma edge function.
> - Ou exigir que clientes façam login anônimo do Supabase antes do upload.

### 4.3. Verificar

1. Vá em **Storage → media**.
2. Deve estar vazio, mas acessível.
3. Teste: faça upload manual de uma imagem de teste pela interface.

---

## 5. Executar o Schema SQL

### 5.1. Abrir o SQL Editor

1. No painel do Supabase, clique em **SQL Editor** (ícone `</>` no menu lateral).
2. Clique em **New query**.

### 5.2. Colar e executar o schema

1. Abra o arquivo `schema.sql` do projeto no VS Code.
2. Selecione todo o conteúdo (`Ctrl+A` / `Cmd+A`).
3. Copie (`Ctrl+C` / `Cmd+C`).
4. Cole no SQL Editor do Supabase (`Ctrl+V` / `Cmd+V`).
5. Clique em **Run** (botão verde, ou `Ctrl+Enter`).

### 5.3. Verificar a execução

Você deve ver a mensagem **"Success. No rows returned."** (ou similar).

Para confirmar que as tabelas foram criadas:

```sql
-- Liste todas as tabelas do schema public
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

Deve retornar:

```
site_settings
portfolio_items
available_arts
shop_products
care_contents
testimonials
institution_pages
link_items
anamneses
user_profiles
```

### 5.4. O que o schema cria

| Item | Quantidade | Descrição |
|---|---|---|
| **Tabelas de negócio** | 9 | site_settings, portfolio_items, available_arts, shop_products, care_contents, testimonials, institution_pages, link_items, anamneses |
| **Tabela de perfil** | 1 | user_profiles (espelha auth.users + role) |
| **Funções** | 2 | handle_updated_at (updated_at automático), handle_new_user (cria perfil no registro) |
| **Triggers** | 11 | 1 por tabela (updated_at) + 1 trigger on auth.users (cria user_profile) |
| **Índices** | 15+ | Por featured, order, category, status, slug (unique), etc. |
| **Políticas RLS** | 30+ | Leitura pública + escrita admin em todas as tabelas |
| **Bucket** | 1 | `media` (público) |

### 5.5. Migrar dados existentes (opcional)

Se você tem dados no Base44 que quer preservar:

1. Exporte os dados do Base44 (se houver um recurso de export JSON/CSV).
2. Transforme para o formato esperado pelas tabelas (o mapeamento está em `src/DATA_MAPPING.md`).
3. Importe via SQL Editor usando `INSERT` em massa, ou use o recurso de **Import CSV** do Supabase Table Editor.

> **Campos especiais:**
> - `blocks_data` em `institution_pages` deve ser JSONB válido.
> - `image_urls` em portfolio/testimonials/shop_products é `TEXT[]` (array).
> - Os campos de data devem ser `TIMESTAMPTZ`.

---

## 6. Configurar .env

### 6.1. Criar o arquivo .env

Na raiz do projeto (ao lado de `package.json`), crie um arquivo chamado `.env`:

```bash
# Na raiz do projeto
touch .env
```

### 6.2. Preencher as variáveis

Edite `.env` com o seguinte conteúdo (substitua pelos seus valores do Passo 3.2):

```env
# Supabase
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key-aqui
VITE_SUPABASE_BUCKET=media

# (Opcional) Manter compatibilidade temporária com Base44 durante a migração
VITE_BASE44_APP_ID=seu-app-id
VITE_BASE44_FUNCTIONS_VERSION=v1
VITE_BASE44_APP_BASE_URL=https://app.db.com
```

> ⚠️ **Importante:**
> - Variáveis Vite **devem** começar com `VITE_`.
> - O arquivo `.env` **não** deve ser commitado no Git (verifique `.gitignore`).
> - Use `.env.local` para sobrescrever localmente sem afetar o time.

### 6.3. Atualizar o .gitignore

Verifique se `.env` está no `.gitignore`:

```bash
# Deve conter:
echo ".env" >> .gitignore
echo ".env.local" >> .gitignore
```

### 6.4. Validar que o appConfig lê as variáveis

O arquivo `src/config/appConfig.js` já está configurado para ler essas variáveis:

```javascript
supabase: {
  url: import.meta.env.VITE_SUPABASE_URL || 'https://vkeeamtluikdiuqgykzq.supabase.co',
  publishableKey: import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_x-...',
  bucket: import.meta.env.VITE_SUPABASE_BUCKET || 'media',
},
```

Se as variáveis não estiverem definidas, os fallbacks (que apontam para um projeto de exemplo) serão usados. **Substitua sempre pelos seus valores reais.**

### 6.5. Reiniciar o servidor de desenvolvimento

Se o servidor de dev já estiver rodando, reinicie-o para que ele pegue as novas variáveis:

```bash
# Ctrl+C para parar
npm run dev
```

---

## 7. Migrar Autenticação

### 7.1. Entender a migração

Atualmente, o app usa o SDK Base44 para autenticação:

- `src/api/base44Client.js` — cria o cliente db.
- `src/lib/AuthContext.jsx` — gerencia estado de auth usando `db.auth.me()`, `db.auth.logout()`, etc.
- `src/lib/app-params.js` — extrai `app_id`, `access_token`, etc. da URL/localStorage.
- `src/services/authService.js` — delega para `db.auth`.

A migração substitui tudo isso pelo Supabase Auth.

### 7.2. Atualizar o supabaseClient.js

O arquivo `src/lib/supabaseClient.js` já cria o cliente Supabase. Adicione o export da instância de auth:

```javascript
import { createClient } from '@supabase/supabase-js';
import { appConfig } from '@/config/appConfig';

const { url, publishableKey, bucket } = appConfig.supabase;

export const supabase = createClient(url, publishableKey);
export const SUPABASE_BUCKET = bucket;
// supabase.auth já está disponível em supabase.auth
```

### 7.3. Reescrever authService.js

Substitua o conteúdo de `src/services/authService.js` por:

```javascript
import { supabase } from '@/lib/supabaseClient';

export const authService = {
  // Usuário atual (com perfil)
  me: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    return { ...user, ...profile };
  },

  // Logout
  logout: async (redirectUrl) => {
    await supabase.auth.signOut();
    if (redirectUrl) window.location.href = redirectUrl;
  },

  // Redirect para login
  redirectToLogin: (nextUrl) => {
    window.location.href = `/login?next=${encodeURIComponent(nextUrl || '/')}`;
  },

  // Verifica se está autenticado
  isAuthenticated: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
  },

  // Login por email/senha
  login: (email, password) =>
    supabase.auth.signInWithPassword({ email, password }),

  // Registro (Supabase confirma por email por padrão)
  register: (email, password) =>
    supabase.auth.signUp({ email, password }),

  // Recuperação de senha
  resetPasswordRequest: (email) =>
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    }),

  resetPassword: (newPassword) =>
    supabase.auth.updateUser({ password: newPassword }),

  // OAuth (Google)
  loginWithGoogle: (fromUrl) =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: fromUrl || window.location.origin },
    }),
};

export default authService;
```

### 7.4. Reescrever AuthContext.jsx

O `AuthContext.jsx` atual tem lógica complexa para verificar "public settings" do db. No Supabase, isso não é necessário. Reescreva:

```javascript
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '@/services/authService';
import { supabase } from '@/lib/supabaseClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    // Verifica sessão ao montar
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const me = await authService.me();
        setUser(me);
        setIsAuthenticated(true);
      }
      setIsLoadingAuth(false);
    };
    init();

    // Escuta mudanças de auth (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session) {
          const me = await authService.me();
          setUser(me);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
        setIsLoadingAuth(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const logout = (redirectUrl) => authService.logout(redirectUrl);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, isLoadingAuth, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return context;
};
```

### 7.5. Atualizar páginas de Login/Register/ResetPassword

As páginas em `src/pages/` (`Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`) atualmente chamam métodos do SDK db. Substitua por chamadas ao `authService`:

| Método Base44 antigo | Método authService novo |
|---|---|
| `db.auth.loginViaEmailPassword(email, password)` | `authService.login(email, password)` |
| `db.auth.loginWithProvider('google', fromUrl)` | `authService.loginWithGoogle(fromUrl)` |
| `db.auth.register({ email, password })` | `authService.register(email, password)` |
| `db.auth.verifyOtp({ email, otpCode })` | *(Supabase usa link por email)* |
| `db.auth.resetPasswordRequest(email)` | `authService.resetPasswordRequest(email)` |
| `db.auth.resetPassword({ resetToken, newPassword })` | `authService.resetPassword(newPassword)` |
| `db.auth.setToken(token)` | *(automático no Supabase)* |

> **Diferença chave:** O Base44 usa OTP (código de 6 dígitos); o Supabase usa link mágico por email por padrão. Para manter o fluxo OTP, ative **Email OTP** em Authentication → Email Templates e use `supabase.auth.verifyOtp({ email, token, type: 'email' })`.

### 7.6. Promover o primeiro usuário a admin

Após o primeiro registro:

1. Vá em **Supabase Dashboard → Table Editor → user_profiles**.
2. Localize seu usuário (pelo email).
3. Altere o campo `role` de `user` para `admin`.
4. Salve.

```sql
-- Ou via SQL:
UPDATE public.user_profiles
SET role = 'admin'
WHERE email = 'seu-email@exemplo.com';
```

---

## 8. Substituir os Services

### 8.1. Entender a arquitetura atual

Todos os services seguem este padrão:

```
src/services/
├── index.js                    # Barrel export
├── baseEntityService.js        # Factory que delega para db.entities
├── portfolioService.js         # createEntityService('PortfolioItem')
├── availableArtService.js      # createEntityService('AvailableArt')
├── productService.js            # createEntityService('ShopProduct')
├── testimonialService.js        # createEntityService('Testimonial')
├── siteSettingsService.js      # createEntityService('SiteSettings')
├── careContentService.js       # createEntityService('CareContent')
├── institutionPageService.js   # createEntityService('InstitutionPage') + serialização de blocks
├── linkItemService.js          # createEntityService('LinkItem')
└── authService.js              # Delega para db.auth
```

A interface de cada service (métodos: `list`, `filter`, `get`, `create`, `update`, `delete`, `bulkCreate`, `updateMany`, `deleteMany`) **não muda** — apenas a implementação interna.

### 8.2. Reescrever baseEntityService.js

Substitua o conteúdo de `src/services/baseEntityService.js` por:

```javascript
import { supabase } from '@/lib/supabaseClient';

/**
 * Factory que cria um serviço de entidade abstraindo o Supabase.
 *
 * Mapeia os métodos do padrão Base44 para queries do Supabase.
 * As páginas e componentes NÃO precisam ser alterados.
 */
export function createEntityService(entityName) {
  // Mapeia nome da entidade (Base44) → nome da tabela (Supabase)
  const tableMap = {
    SiteSettings: 'site_settings',
    PortfolioItem: 'portfolio_items',
    AvailableArt: 'available_arts',
    ShopProduct: 'shop_products',
    CareContent: 'care_contents',
    Testimonial: 'testimonials',
    InstitutionPage: 'institution_pages',
    LinkItem: 'link_items',
    Anamnese: 'anamneses',
  };

  const table = tableMap[entityName];
  if (!table) throw new Error(`Entidade desconhecida: ${entityName}`);

  return {
    list: async (sort, limit) => {
      let query = supabase.from(table).select('*');
      if (sort) query = query.order(sort.startsWith('-') ? sort.slice(1) : sort, { ascending: !sort.startsWith('-') });
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },

    filter: async (filterObj, sort, limit) => {
      let query = supabase.from(table).select('*');
      if (filterObj) query = query.match(filterObj);
      if (sort) query = query.order(sort.startsWith('-') ? sort.slice(1) : sort, { ascending: !sort.startsWith('-') });
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },

    get: async (id) => {
      const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
      if (error) throw error;
      return data;
    },

    create: async (data) => {
      const { data: result, error } = await supabase.from(table).insert(data).select().single();
      if (error) throw error;
      return result;
    },

    update: async (id, data) => {
      const { data: result, error } = await supabase.from(table).update(data).eq('id', id).select().single();
      if (error) throw error;
      return result;
    },

    delete: async (id) => {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      return true;
    },

    bulkCreate: async (items) => {
      const { data, error } = await supabase.from(table).insert(items).select();
      if (error) throw error;
      return data;
    },

    updateMany: async (query, update) => {
      // Supabase não tem updateMany nativo com operadores MongoDB;
      // converter para filter + update em lote
      const { data: matching, error: findError } = await supabase.from(table).select('id').match(query);
      if (findError) throw findError;
      const ids = matching.map(m => m.id);
      const { data, error } = await supabase.from(table).update(update.$set || update).in('id', ids).select();
      if (error) throw error;
      return data;
    },

    deleteMany: async (query) => {
      const { data: matching, error: findError } = await supabase.from(table).select('id').match(query);
      if (findError) throw findError;
      const ids = matching.map(m => m.id);
      const { error } = await supabase.from(table).delete().in('id', ids);
      if (error) throw error;
      return true;
    },
  };
}
```

### 8.3. Atualizar institutionPageService.js

Este service tem serialização especial de `blocks_data`. **A lógica não muda** — apenas a base muda automaticamente porque `baseEntityService` foi reescrito. Mantenha o arquivo como está.

> **Nota:** No Supabase, `blocks_data` é `JSONB`, então você **poderia** armazenar o array diretamente. Mas manter a serialização JSON string funciona igualmente bem e evita mudanças. Avalie simplificar depois.

### 8.4. Verificar institutionPageService (opcional simplificação)

Se quiser simplificar (já que Supabase suporta JSONB nativamente):

```javascript
import { createEntityService } from './baseEntityService';

const base = createEntityService('InstitutionPage');

export const institutionPageService = {
  list: (sort, limit) => base.list(sort, limit),
  filter: (query, sort, limit) => base.filter(query, sort, limit),
  get: (id) => base.get(id),
  getBySlug: async (slug) => {
    const items = await base.filter({ slug });
    return items[0] || null;
  },
  create: (data) => base.create(data),
  update: (id, data) => base.update(id, data),
  delete: (id) => base.delete(id),
};
```

> ⚠️ Se fizer essa simplificação, altere o schema para que `blocks_data` seja apenas `blocks` (JSONB direto) e atualize `BlockRenderer` e `PaginaBlockEditor` para lerem `blocks` em vez de `blocks_data`.

### 8.5. Testar os services

Crie um arquivo de teste temporário (ex: `src/_test_services.jsx`) ou use o console do navegador:

```javascript
import { portfolioService } from '@/services';

// No console do navegador, após importar:
const items = await portfolioService.list('-created_date', 5);
console.log('Portfolio:', items);
```

Deve retornar os registros do Supabase (vazio inicialmente, sem erro).

---

## 9. Remover Base44

### 9.1. Remover imports do Base44

Procure no projeto por todas as referências a `@base44`:

```bash
# No VS Code, use Ctrl+Shift+F (busca global) por:
@base44
base44
base44Client
app-params
```

Arquivos que referenciam o Base44:

| Arquivo | Ação |
|---|---|
| `src/api/base44Client.js` | **Excluir** |
| `src/lib/app-params.js` | **Excluir** |
| `src/lib/AuthContext.jsx` | **Reescrito no Passo 7.4** |
| `src/services/authService.js` | **Reescrito no Passo 7.3** |
| `src/services/baseEntityService.js` | **Reescrito no Passo 8.2** |
| `src/components/admin/AdminNav.jsx` | Verifique: usa `authService.logout()` ✅ (já está ok) |
| `src/pages/admin/AdminSettings.jsx` | Verifique: usa `authService.logout()` ✅ |
| `src/pages/Login.jsx` | Atualizar chamadas (Passo 7.5) |
| `src/pages/Register.jsx` | Atualizar chamadas (Passo 7.5) |
| `src/pages/ForgotPassword.jsx` | Atualizar chamadas (Passo 7.5) |
| `src/pages/ResetPassword.jsx` | Atualizar chamadas (Passo 7.5) |

### 9.2. Excluir arquivos do Base44

```bash
rm src/api/base44Client.js
rm src/lib/app-params.js
```

Se a pasta `src/api/` ficar vazia, pode removê-la:

```bash
rmdir src/api/   # se vazia
```

### 9.3. Atualizar vite.config.js

Remova o plugin do Base44 do `vite.config.js`:

**Antes:**

```javascript

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  logLevel: 'error',
  plugins: [
    base44({
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
```

**Depois:**

```javascript
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
```

### 9.4. Remover pacotes do Base44 do package.json

Edite `package.json` e remova das `dependencies`:

```json
"@base44/sdk": "^0.8.36",
"@base44/vite-plugin": "^1.0.28",
```

Depois reinstale:

```bash
npm install
```

### 9.5. Remover pastas do Base44

```bash
# Se existirem
rm -rf base44/
rm -rf base44/entities/
rm -rf base44/agents/
rm -f base44/config.jsonc
```

> **Atenção:** Mantenha estes arquivos se quiser referência dos schemas de entidades. Mas eles não são mais usados pelo runtime.

### 9.6. Verificar que não há mais referências

```bash
# Busca por qualquer referência residual
grep -r "@base44" src/ --include="*.jsx" --include="*.js"
grep -r "base44Client" src/ --include="*.jsx" --include="*.js"
grep -r "app-params" src/ --include="*.jsx" --include="*.js"
```

Se retornar vazio, a migração está completa.

### 9.7. Remover variáveis Base44 do .env

Edite `.env` e remova:

```env
# Remover estas linhas:
VITE_BASE44_APP_ID=...
VITE_BASE44_FUNCTIONS_VERSION=...
VITE_BASE44_APP_BASE_URL=...
```

### 9.8. Atualizar AuthContext no App.jsx

O `App.jsx` importa `AuthProvider` de `@/lib/AuthContext`. Como você reescreveu o `AuthContext.jsx` no Passo 7.4, o import continua funcionando — apenas certifique-se de que o `AuthenticatedApp` interno não usa mais `isLoadingPublicSettings` (que não existe mais).

No `App.jsx`, o componente `AuthenticatedApp` verifica `isLoadingPublicSettings`. Troque por `isLoadingAuth`:

```javascript
const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }
  // ... resto do Routes
};
```

---

## 10. Executar Localmente

### 10.1. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

O Vite vai iniciar em `http://localhost:5173`.

### 10.2. Verificar no navegador

Abra `http://localhost:5173` no navegador.

**O que deve aparecer:**
- ✅ Home carrega com a foto, nome e bio (ou placeholders se não houver dados).
- ✅ Navegação funciona (botões levam às páginas).
- ✅ Sem erros no console (pressione F12 → Console).

**Problemas comuns:**

| Problema | Causa | Solução |
|---|---|---|
| Tela branca | Erro de import/Javascript | Veja o console (F12); corrija os imports |
| `Cannot resolve '@/...'` | Alias `@` não configurado | Verifique `vite.config.js` (Passo 9.3) |
| `Invalid API key` | `.env` incorreto | Verifique as variáveis (Passo 6) |
| Dados não carregam | RLS bloqueando | Verifique se as políticas estão ativas; confirme que está autenticado |
| Upload não funciona | Bucket não criado | Verifique Storage (Passo 4) |
| Login não funciona | Auth mal configurado | Verifique Authentication (Passo 7) |

### 10.3. Testar o fluxo completo

1. **Home:** deve mostrar hero + navegação + previews (vazios inicialmente).
2. **Login:** acesse `/login`, registre-se com email/senha.
3. **Promover a admin:** vá no Supabase e mude seu `role` para `admin` (Passo 7.6).
4. **Admin:** clique 7x na estrela do footer (easter egg) ou acesse `/admin` diretamente.
5. **Configurações:** em `/admin/configuracoes`, preencha nome, bio, foto, Instagram, WhatsApp.
6. **Portfólio:** em `/admin/portfolio`, crie um item com imagem e marque como destaque.
7. **Home novamente:** o preview do portfólio deve mostrar o item criado.
8. **Páginas:** crie uma página "Sobre Mim" com slug `sobre-mim`, adicione blocos, publique.
9. **Contatos:** crie links (Instagram, WhatsApp, etc.).
10. **Depoimentos:** acesse `/depoimentos` como visitante, envie um depoimento. Depois como admin, aprove em `/admin/depoimentos`.

### 10.4. Habilitar Hot Reload

O Vite tem hot reload por padrão. Se não estiver funcionando:

```bash
# Limpar cache do Vite
rm -rf node_modules/.vite
npm run dev
```

---

## 11. Gerar Build

### 11.1. Build de produção

```bash
npm run build
```

Isso vai:
1. Rodar o ESLint (`npm run lint` se configurado no build).
2. Compilar todo o React/JSX com Vite.
3. Minificar e otimizar os assets.
4. Gerar a pasta `dist/`.

### 11.2. Verificar a pasta dist

```bash
ls -la dist/
```

Deve conter:

```
dist/
├── index.html              # HTML de entrada
├── assets/
│   ├── index-[hash].js     # Bundle JS minificado
│   ├── index-[hash].css    # CSS minificado
│   └── ...                  # Outros chunks
└── images/                 # Assets estáticos copiados de public/
```

### 11.3. Testar o build localmente

```bash
npm run preview
```

O Vite vai servir o build em `http://localhost:4173`. Teste todas as funcionalidades — deve se comportar igual ao dev, mas mais rápido.

### 11.4. Otimizar o build (opcional)

Se o bundle estiver muito grande, analise:

```bash
# Instalar rollup-plugin-visualizer (se ainda não tiver)
npm install -D rollup-plugin-visualizer
```

Adicione no `vite.config.js`:

```javascript
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({ open: true, filename: 'bundle-analysis.html' }),
  ],
  // ...
});
```

Rode `npm run build` e veja `bundle-analysis.html` para identificar dependências pesadas.

### 11.5. Configurar SPA fallback (para rotas)

Como o app usa React Router (client-side routing), o servidor de produção precisa redirecionar todas as rotas para `index.html`. Isso é configurado no Passo 12 (hospedagem).

---

## 12. Publicar em Produção

### 12.1. Escolher a hospedagem

Recomendações para apps React/Vite:

| Plataforma | Prós | Contras | Custo |
|---|---|---|---|
| **Vercel** | Deploy em 1 clique, otimizado para Vite | Projeto gratuito limitado | Free → $20/mês |
| **Netlify** | Fácil, SPA redirect nativo | Build minutes limitados | Free → $19/mês |
| **Cloudflare Pages** | Rápido, generous free tier | Configuração manual | Free → $20/mês |
| **GitHub Pages** | Grátis para repositórios públicos | Sem HTTPS custom em plano free | Grátis |

Recomendação: **Vercel** (mais simples e otimizado para Vite).

### 12.2. Opção A — Deploy na Vercel

1. Crie uma conta em [vercel.com](https://vercel.com) (pode logar com GitHub).
2. Clique em **Add New → Project**.
3. Importe o repositório do GitHub (faça `git push` primeiro, se ainda não o fez).
4. Configurações de build:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
5. **Environment Variables:** adicione as mesmas do `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_SUPABASE_BUCKET`
6. Clique em **Deploy**.
7. Aguarde 1–2 minutos.
8. Acesse a URL gerada (ex: `km-kelsylen.vercel.app`).

### 12.3. Opção B — Deploy no Netlify

1. Crie conta em [netlify.com](https://netlify.com).
2. **Add new site → Import an existing project**.
3. Conecte ao GitHub e selecione o repositório.
4. Configurações:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. **Environment variables:** adicione as mesmas do `.env`.
6. Clique em **Deploy site**.

**SPA Redirect (importante no Netlify):**

Crie um arquivo `public/_redirects` com:

```
/*    /index.html   200
```

Isso garante que todas as rotas (ex: `/portfolio`, `/admin`) redirecionem para o `index.html` para o React Router cuidar.

### 12.4. Opção C — Cloudflare Pages

1. Crie conta em [pages.cloudflare.com](https://pages.cloudflare.com).
2. **Create a project → Connect to Git**.
3. Selecione o repositório.
4. Configurações:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. **Environment variables:** adicione as do `.env`.
6. **Save and Deploy**.

### 12.5. Configurar domínio customizado

1. Na plataforma escolhida, vá em **Domains / Custom Domains**.
2. Adicione seu domínio (ex: `kelsylenmachado.com.br`).
3. Configure os DNS conforme instruções (geralmente um CNAME apontando para a plataforma).
4. Aguarde a propagação (pode levar até 48h, geralmente 15–30min).
5. HTTPS é provisionado automaticamente.

### 12.6. Atualizar Supabase com a URL de produção

1. No Supabase Dashboard → **Authentication → URL Configuration**.
2. **Site URL:** mude para `https://kelsylenmachado.com.br`.
3. **Redirect URLs:** adicione `https://kelsylenmachado.com.br/**`.
4. Salve.

### 12.7. Configurar variáveis de ambiente de produção

Na plataforma de hospedagem (Vercel/Netlify/Cloudflare), certifique-se de que as variáveis de ambiente estão definidas para **Production** (não apenas Preview/Development).

### 12.8. Testar em produção

1. Acesse a URL de produção.
2. Teste login, logout, criação de itens, upload de imagens, envio de depoimento.
3. Verifique o console (F12) — não deve haver erros.
4. Teste em mobile (responsividade).
5. Teste o fluxo de admin completo.

### 12.9. Monitoramento (recomendado)

- **Vercel Analytics:** ative em Project → Analytics (gratuito no plano hobby).
- **Supabase Logs:** Dashboard → Logs → para ver queries em tempo real.
- **Error tracking:** considere Sentry (gratuito para pequenos projetos).

---

## Checklist Final

Antes de considerar a migração completa, verifique:

- [ ] ZIP exportado e extraído
- [ ] `npm install` rodou sem erros
- [ ] Projeto Supabase criado
- [ ] Credenciais anotadas (URL, anon key, service role key)
- [ ] Bucket `media` criado no Storage
- [ ] Schema SQL executado (10 tabelas + RLS + triggers)
- [ ] `.env` configurado com as variáveis corretas
- [ ] `authService.js` reescrito para Supabase Auth
- [ ] `AuthContext.jsx` reescrito para Supabase Auth
- [ ] Páginas de Login/Register/ResetPassword atualizadas
- [ ] `baseEntityService.js` reescrito para Supabase
- [ ] `vite.config.js` atualizado (plugin Base44 removido)
- [ ] `package.json` atualizado (pacotes Base44 removidos)
- [ ] `src/api/base44Client.js` excluído
- [ ] `src/lib/app-params.js` excluído
- [ ] Pasta `base44/` removida (opcional, para referência)
- [ ] `npm run dev` funciona sem erros no console
- [ ] Login/registro funcionam
- [ ] Upload de imagens funciona
- [ ] CRUD do admin funciona
- [ ] `npm run build` gera a pasta `dist/` sem erros
- [ ] Deploy na plataforma de hospedagem concluído
- [ ] Domínio customizado configurado (se aplicável)
- [ ] Supabase Authentication URLs atualizadas para produção
- [ ] Fluxo completo testado em produção

---

## Resumo das Decisões de Migração

| Item | Decisão | Motivo |
|---|---|---|
| **Backend** | Supabase (PostgreSQL + Auth + Storage) | Open source, free tier generoso, compatível com RLS |
| **Auth** | Supabase Auth (Email + Google OAuth) | Substitui diretamente o Base44 Auth |
| **Storage** | Supabase Storage (bucket `media`) | Já estava migrado; apenas ajustar políticas |
| **Tabela de perfis** | `user_profiles` (espelha auth.users + role) | Supabase não tem campo `role` nativo |
| **Mapeamento de campos** | `created_date` → `created_at`, `created_by_id` → `created_by` | Convenção Supabase |
| **Interface dos services** | Mantida igual | Nenhuma página/componente precisa mudar |
| **Hospedagem** | Vercel (recomendado) | Otimizado para Vite, deploy em 1 clique |

---

## Arquivos de Referência

| Documento | Caminho | Conteúdo |
|---|---|---|
| Schema SQL | `schema.sql` | Todas as tabelas, índices, RLS, triggers |
| Mapeamento de dados | `src/DATA_MAPPING.md` | Mapeamento campo-a-campo Base44 → Supabase |
| Fluxos do app | `src/APP_FLOW.md` | Documentação de todos os fluxos de usuário |
| Arquitetura | `ARCHITECTURE.md` | Análise da arquitetura do projeto |
| Estrutura de pastas | `PROJECT_STRUCTURE.md` | Visão geral da organização de arquivos |

---

*Documento gerado em 2026-07-07. Se encontrar erros ou tiver dúvidas, consulte a [documentação oficial do Supabase](https://supabase.com/docs).*