const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# Guia de Migração: Remover a Dependência da Base44

Este documento detalha, passo a passo, como transformar este projeto em uma aplicação React + Vite + Supabase 100% independente, sem alterar layout, funcionalidades ou experiência do usuário.

---

## Sumário

1. [Visão geral da arquitetura atual](#1-visão-geral-da-arquitetura-atual)
2. [Arquivos que dependem da Base44](#2-arquivos-que-dependem-da-base44)
3. [Ordem recomendada de migração](#3-ordem-recomendada-de-migração)
4. [Etapa 1: Remover o plugin do Vite](#etapa-1-remover-o-plugin-do-vite)
5. [Etapa 2: Remover dependências do package.json](#etapa-2-remover-dependências-do-packagejson)
6. [Etapa 3: Substituir baseEntityService por Supabase](#etapa-3-substituir-baseentityservice-por-supabase)
7. [Etapa 4: Substituir authService e AuthContext](#etapa-4-substituir-authservice-e-authcontext)
8. [Etapa 5: Reescrever páginas de autenticação](#etapa-5-reescrever-páginas-de-autenticação)
9. [Etapa 6: Limpeza final](#etapa-6-limpeza-final)
10. [Riscos por etapa](#riscos-por-etapa)
11. [Checklist completo](#checklist-completo)

---

## 1. Visão geral da arquitetura atual

O projeto foi desacoplado parcialmente. A camada de **services** já abstrai toda a lógica de acesso a dados, o que significa que **nenhuma página ou componente precisa ser alterado** durante a migração — apenas os arquivos de infraestrutura.

```
PÁGINAS E COMPONENTES (não mudar)
        │
        ▼
SERVICES (ponto único de troca)
  ├── baseEntityService.js  ← trocar implementação
  ├── authService.js         ← trocar implementação
  └── supabaseUpload.js     ← já usa Supabase ✅
        │
        ▼
INFRAESTRUTURA (remover/trocar)
  ├── base44Client.js       ← remover
  ├── app-params.js         ← remover
  ├── AuthContext.jsx       ← reescrever
  └── vite.config.js        ← remover plugin
```

---

## 2. Arquivos que dependem da Base44

### Arquivos a MODIFICAR (substituir implementação)

| Arquivo | Dependência | Ação |
|---|---|---|
| `vite.config.js` | `@base44/vite-plugin` | Remover plugin (alias `@` já foi adicionado) |
| `src/services/baseEntityService.js` | `db.entities` | Trocar por Supabase |
| `src/services/authService.js` | `db.auth` | Trocar por Supabase Auth |
| `src/lib/AuthContext.jsx` | `db.auth`, `createAxiosClient` do SDK | Reescrever com Supabase |
| `src/pages/Login.jsx` | `db.auth.loginViaEmailPassword` | Reescrever com Supabase |
| `src/pages/Register.jsx` | `db.auth.register`, `verifyOtp`, `setToken` | Reescrever com Supabase |
| `src/pages/ForgotPassword.jsx` | `db.auth.resetPasswordRequest` | Reescrever com Supabase |
| `src/pages/ResetPassword.jsx` | `db.auth.resetPassword` | Reescrever com Supabase |
| `src/lib/PageNotFound.jsx` | `db.auth.me()` | Substituir por `supabase.auth.getUser()` |

> **Nota sobre InstitutionPage:** O campo `blocks_data` é armazenado como JSON string. Ao migrar para Supabase, pode ser mantido como `TEXT` ou convertido para `JSONB` (recomendado). O `institutionPageService.js` já abstrai a serialização/deserialização.

### Arquivos a REMOVER

| Arquivo | Motivo |
|---|---|
| `src/api/base44Client.js` | Cliente do SDK Base44 — não existirá sem o pacote |
| `src/lib/app-params.js` | Parâmetros da plataforma Base44 (app_id, token, etc.) |
| `base44/config.jsonc` | Configuração da plataforma |
| `base44/entities/*.jsonc` | Schemas das entidades (usar para criar tabelas SQL) |

### Arquivos a REMOVER do `package.json`

| Pacote | Motivo |
|---|---|
| `@base44/sdk` | SDK da plataforma |
| `@base44/vite-plugin` | Plugin do Vite da plataforma |

---

## 3. Ordem recomendada de migração

A migração deve seguir esta ordem para minimizar quebras:

1. **Configurar Supabase** (tabelas + auth + storage) — prerequisites
2. **Trocar `baseEntityService.js`** — migra o banco de dados
3. **Trocar `authService.js` + `AuthContext.jsx`** — migra a autenticação
4. **Reescrever páginas de auth** — Login, Register, etc.
5. **Corrigir `PageNotFound.jsx`** — pequeno ajuste
6. **Remover plugin do Vite** — desacopla o build
7. **Remover dependências do `package.json`** — limpeza
8. **Remover arquivos órfãos** — `base44Client.js`, `app-params.js`, `base44/`
9. **Testar tudo** — rodar o app e validar todos os fluxos

> **Princípio fundamental:** Troque um arquivo por vez, teste, avance. Não tente migrar tudo de uma vez.

---

## Etapa 1: Remover o plugin do Vite

### Arquivo: `vite.config.js`

**Antes:**
```js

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
```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  logLevel: 'error',
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
```

> ✅ O alias `@` já foi pré-configurado, então a remoção do plugin não quebra os imports.

---

## Etapa 2: Remover dependências do `package.json`

```bash
npm uninstall @base44/sdk @base44/vite-plugin
```

### Pacotes potencialmente desnecessários (opcional)

Estes pacotes estão no `package.json` mas não são utilizados pelo código da aplicação. Podem ser removidos para reduzir o tamanho de `node_modules`:

```bash
npm uninstall @hello-pangea/dnd @hookform/resolvers @stripe/react-stripe-js @stripe/stripe-js canvas-confetti html2canvas jspdf next-themes react-hot-toast react-leaflet react-markdown react-quill react-resizable-panels recharts sonner three moment
```

> ⚠️ **Atenção:** Alguns destes pacotes podem ser dependências de componentes shadcn/ui não utilizados. Se um erro de importação surgir, reinstale o pacote específico. Mantenha `react-hook-form`, `date-fns`, `react-day-picker`, `zod`, `cmdk`, `embla-carousel-react`, `input-otp` e `vaul` — estes são usados por componentes shadcn ativos.

---

## Etapa 3: Substituir `baseEntityService` por Supabase

### Pré-requisito: Criar tabelas no Supabase

Use os schemas em `base44/entities/*.jsonc` como referência para criar as tabelas:

```sql
-- Exemplo: PortfolioItem
CREATE TABLE portfolio_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  image_url TEXT,
  image_urls TEXT[],
  featured BOOLEAN DEFAULT false,
  "order" INTEGER DEFAULT 0,
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW(),
  created_by_id UUID REFERENCES auth.users(id)
);

-- Habilitar RLS
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;

-- Leitura pública
CREATE POLICY "Public read" ON portfolio_items FOR SELECT USING (true);

-- Escrita apenas para admins
CREATE POLICY "Admin write" ON portfolio_items FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
```

Repita para: `available_arts`, `shop_products`, `testimonials`, `site_settings`, `care_contents`.

### Arquivo: `src/services/baseEntityService.js`

**Antes:**
```js

export function createEntityService(entityName) {
  const entity = db.entities[entityName];
  return {
    list: (sort, limit) => entity.list(sort, limit),
    filter: (query, sort, limit) => entity.filter(query, sort, limit),
    get: (id) => entity.get(id),
    create: (data) => entity.create(data),
    update: (id, data) => entity.update(id, data),
    delete: (id) => entity.delete(id),
    bulkCreate: (data) => entity.bulkCreate(data),
    updateMany: (query, update) => entity.updateMany(query, update),
    deleteMany: (query) => entity.deleteMany(query),
  };
}
```

**Depois:**
```js
import { supabase } from '@/lib/supabaseClient';

// Mapeia nomes de entidades para nomes de tabelas
const TABLE_MAP = {
  PortfolioItem: 'portfolio_items',
  AvailableArt: 'available_arts',
  ShopProduct: 'shop_products',
  Testimonial: 'testimonials',
  SiteSettings: 'site_settings',
  CareContent: 'care_contents',
  InstitutionPage: 'institution_pages',
  LinkItem: 'link_items',
};

// Converte sort do formato Base44 ("-created_date") para Supabase
const parseSort = (sort) => {
  if (!sort) return undefined;
  if (sort.startsWith('-')) {
    return { column: sort.slice(1), ascending: false };
  }
  return { column: sort, ascending: true };
};

export function createEntityService(entityName) {
  const table = TABLE_MAP[entityName];
  if (!table) throw new Error(`Unknown entity: ${entityName}`);

  return {
    list: async (sort, limit) => {
      let q = supabase.from(table).select('*');
      const s = parseSort(sort);
      if (s) q = q.order(s.column, { ascending: s.ascending });
      if (limit) q = q.limit(limit);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    },

    filter: async (query, sort, limit) => {
      let q = supabase.from(table).select('*');
      // Suporte básico a filtros de igualdade
      if (query) {
        for (const [key, value] of Object.entries(query)) {
          q = q.eq(key, value);
        }
      }
      const s = parseSort(sort);
      if (s) q = q.order(s.column, { ascending: s.ascending });
      if (limit) q = q.limit(limit);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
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
    },

    bulkCreate: async (items) => {
      const { data, error } = await supabase.from(table).insert(items).select();
      if (error) throw error;
      return data || [];
    },

    updateMany: async (query, update) => {
      let q = supabase.from(table).update(update.$set || update);
      if (query) {
        for (const [key, value] of Object.entries(query)) {
          q = q.eq(key, value);
        }
      }
      const { data, error } = await q.select();
      if (error) throw error;
      return data || [];
    },

    deleteMany: async (query) => {
      let q = supabase.from(table).delete();
      if (query) {
        for (const [key, value] of Object.entries(query)) {
          q = q.eq(key, value);
        }
      }
      const { error } = await q;
      if (error) throw error;
    },
  };
}
```

> ⚠️ **Notas sobre compatibilidade:**
> - O Base44 retorna `created_date` e `updated_date` como campos automáticos. No Supabase, adicione `DEFAULT NOW()` nas colunas.
> - O Base44 retorna `created_by_id` automaticamente. No Supabase, defina via RLS ou trigger.
> - Filtros complexos (`$gte`, `$in`, etc.) usados pelo Base44 precisam de tradução adicional. Revise os usos de `.filter()` no código.

---

## Etapa 4: Substituir `authService` e `AuthContext`

### Arquivo: `src/services/authService.js`

**Antes:**
```js

export const authService = {
  me: () => db.auth.me(),
  logout: (redirectUrl) => db.auth.logout(redirectUrl),
  redirectToLogin: (nextUrl) => db.auth.redirectToLogin(nextUrl),
  isAuthenticated: () => db.auth.isAuthenticated(),
  updateMe: (data) => db.auth.updateMe(data),
};
```

**Depois:**
```js
import { supabase } from '@/lib/supabaseClient';

export const authService = {
  me: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    // Buscar dados extras do perfil (ex: role) se houver tabela profiles
    return { id: user.id, email: user.email, ...user.user_metadata };
  },

  logout: async (redirectUrl) => {
    await supabase.auth.signOut();
    if (redirectUrl) window.location.href = redirectUrl;
  },

  redirectToLogin: (nextUrl) => {
    window.location.href = `/login?from=${encodeURIComponent(nextUrl || '/')}`;
  },

  isAuthenticated: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
  },

  updateMe: async (data) => {
    const { data: { user }, error } = await supabase.auth.updateUser({
      data: data,
    });
    if (error) throw error;
    return user;
  },
};
```

### Arquivo: `src/lib/AuthContext.jsx`

Reescrever completamente. A versão atual faz chamadas à API da Base44 (`/api/apps/public`, `createAxiosClient`). A nova versão usa o listener de sessão do Supabase:

```jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null);

  useEffect(() => {
    // Verificar sessão inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        setIsAuthenticated(true);
      }
      setIsLoadingAuth(false);
      setAuthChecked(true);
      setIsLoadingPublicSettings(false);
    });

    // Escutar mudanças de auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setIsAuthenticated(!!session);
      setAuthChecked(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUserAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user || null);
    setIsAuthenticated(!!session);
    setIsLoadingAuth(false);
    setAuthChecked(true);
  };

  const logout = async (shouldRedirect = true) => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAuthenticated(false);
    if (shouldRedirect) window.location.href = '/login';
  };

  const navigateToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, isLoadingAuth, isLoadingPublicSettings,
      authError, appPublicSettings, authChecked, logout, navigateToLogin,
      checkUserAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
```

---

## Etapa 5: Reescrever páginas de autenticação

### `src/pages/Login.jsx`

**Mudanças principais:**
- `db.auth.loginViaEmailPassword(email, password)` → `supabase.auth.signInWithPassword({ email, password })`
- `db.auth.loginWithProvider("google", "/admin")` → `supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: "/admin" } })`
- Remover import de `base44`

```jsx
// Login.jsx — trechos modificados
import { supabase } from '@/lib/supabaseClient';

// ...
const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    window.location.href = "/admin";
  } catch (err) {
    setError(err.message || "E-mail ou senha inválidos");
  } finally {
    setLoading(false);
  }
};

const handleGoogle = () => {
  supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: "/admin" } });
};
```

### `src/pages/Register.jsx`

**Mudanças principais:**
- `db.auth.register({ email, password })` → `supabase.auth.signUp({ email, password })`
- O fluxo OTP não é nativo do Supabase. Opções:
  - **Simplificar**: remover OTP, usar confirmação por e-mail do Supabase.
  - **Manter OTP**: configurar Supabase MFA ou implementar verificação customizada.

```jsx
// Register.jsx — versão simplificada sem OTP
import { supabase } from '@/lib/supabaseClient';

const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  if (password !== confirmPassword) { setError("As senhas não coincidem"); return; }
  setLoading(true);
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    // Se confirmação por e-mail estiver ativa:
    toast({ title: "Conta criada!", description: "Verifique seu e-mail para confirmar." });
    // Se não, redirecionar:
    if (data.session) window.location.href = "/admin";
  } catch (err) {
    setError(err.message || "Erro ao criar conta");
  } finally {
    setLoading(false);
  }
};

const handleGoogle = () => {
  supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: "/admin" } });
};
```

### `src/pages/ForgotPassword.jsx`

```jsx
import { supabase } from '@/lib/supabaseClient';

// Substituir:
// await db.auth.resetPasswordRequest(email);
// Por:
await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/reset-password`,
});
```

### `src/pages/ResetPassword.jsx`

O Supabase envia o token via URL hash (`#access_token=...`). A recuperação é diferente:

```jsx
import { supabase } from '@/lib/supabaseClient';

// No lugar de ler ?token= da query string:
// Usar o hash do Supabase para atualizar a senha:
const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  if (newPassword !== confirmPassword) { setError("As senhas não coincidem"); return; }
  setLoading(true);
  try {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    window.location.href = "/login";
  } catch (err) {
    setError(err.message || "Falha ao redefinir senha");
  } finally {
    setLoading(false);
  }
};
```

---

## Etapa 5b: Corrigir `PageNotFound.jsx`

### Arquivo: `src/lib/PageNotFound.jsx`

**Antes:**
```js

// ...
const user = await db.auth.me();
```

**Depois:**
```js
import { supabase } from '@/lib/supabaseClient';
// ...
const { data: { user } } = await supabase.auth.getUser();
return { user, isAuthenticated: !!user };
```

---

## Etapa 6: Limpeza final

### Remover arquivos órfãos

```bash
rm src/api/base44Client.js
rm src/lib/app-params.js
rm -rf base44/
```

### Remover imports órfãos

Após remover os arquivos acima, procure e remova imports quebrados:

```bash
# Encontrar referências remanescentes
grep -r "base44" src/
grep -r "appParams" src/
grep -r "app-params" src/
grep -r "@base44" src/ vite.config.js
```

### Atualizar `.env`

Remover as variáveis da Base44 do `.env`:

```env
# Remover estas linhas:
# VITE_BASE44_APP_ID=
# VITE_BASE44_FUNCTIONS_VERSION=
# VITE_BASE44_APP_BASE_URL=
```

---

## Riscos por etapa

| Etapa | Risco | Mitigação |
|---|---|---|
| 1. Remover plugin Vite | HMR e notificações da plataforma param de funcionar | Use o HMR nativo do Vite |
| 2. Remover pacotes | Imports quebrados se houver código não detectado | Rode `grep -r "base44" src/` antes |
| 3. Migrar baseEntityService | Diferenças de API entre Base44 e Supabase (filtros complexos, sorting) | Teste cada service individualmente |
| 4. Migrar AuthContext | Sessão do Supabase é diferente (JWT vs token) | Teste login, logout e refresh |
| 5. Reescrever páginas auth | Fluxo OTP do Register não existe no Supabase | Simplificar para confirmação por e-mail |
| 6. Limpeza | Imports órfãos causam build errors | Use `grep` e o error output do Vite |

---

## Checklist completo

### Pré-migração
- [ ] Criar projeto no Supabase
- [ ] Criar tabelas SQL baseadas em `base44/entities/*.jsonc`
- [ ] Configurar RLS nas tabelas
- [ ] Configurar Auth Providers no Supabase (Google, etc.)
- [ ] Configurar bucket de Storage e políticas
- [ ] Preencher `.env` com credenciais do Supabase

### Migração de dados
- [ ] Substituir `baseEntityService.js` por implementação Supabase
- [ ] Testar `list()`, `filter()`, `get()`, `create()`, `update()`, `delete()` de cada service
- [ ] Validar filtros complexos (ex: `{ featured: true, available: true }`)
- [ ] Validar sorting (ex: `-created_date`, `order`)

### Migração de autenticação
- [ ] Reescrever `authService.js` com Supabase Auth
- [ ] Reescrever `AuthContext.jsx` com listener de sessão Supabase
- [ ] Reescrever `Login.jsx` com `signInWithPassword`
- [ ] Reescrever `Register.jsx` com `signUp` (sem OTP ou com confirmação)
- [ ] Reescrever `ForgotPassword.jsx` com `resetPasswordForEmail`
- [ ] Reescrever `ResetPassword.jsx` com `updateUser`
- [ ] Reescrever `PageNotFound.jsx` com `getUser`
- [ ] Testar login com e-mail/senha
- [ ] Testar login com Google
- [ ] Testar registro
- [ ] Testar recuperação de senha
- [ ] Testar logout
- [ ] Testar ProtectedRoute

### Build e deploy
- [ ] Remover `@base44/vite-plugin` do `vite.config.js`
- [ ] Remover `@base44/sdk` e `@base44/vite-plugin` do `package.json`
- [ ] Remover pacotes desnecessários (opcional)
- [ ] Remover `src/api/base44Client.js`
- [ ] Remover `src/lib/app-params.js`
- [ ] Remover `base44/` directory
- [ ] Remover variáveis Base44 do `.env`
- [ ] Rodar `npm install` sem erros
- [ ] Rodar `npm run build` sem erros
- [ ] Rodar `npm run dev` e testar todos os fluxos
- [ ] Deploy e teste em produção