const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

# APP_FLOW.md — Documentação Completa de Fluxos do Aplicativo

> **Objetivo:** Este documento descreve o comportamento do aplicativo passo a passo, do ponto de vista do usuário e do sistema. Ao final, outro desenvolvedor conseguirá reproduzir exatamente a mesma experiência.
>
> **Data de referência:** 2026-07-07

---

## Índice

1. [Visão Geral e Arquitetura](#1-visão-geral-e-arquitetura)
2. [Fluxo da Home](#2-fluxo-da-home)
3. [Fluxo do Portfólio](#3-fluxo-do-portfólio)
4. [Fluxo de Disponíveis](#4-fluxo-de-disponíveis)
5. [Fluxo de Depoimentos](#5-fluxo-de-depoimentos)
6. [Fluxo do Ateliê (Loja)](#6-fluxo-do-ateliê-loja)
7. [Fluxo da Página Sobre Mim](#7-fluxo-da-página-sobre-mim)
8. [Fluxo da Página Pré e Pós Tatuagem](#8-fluxo-da-página-pré-e-pós-tatuagem)
9. [Fluxo da Anamnese](#9-fluxo-da-anamnese)
10. [Fluxo da Página Contatos](#10-fluxo-da-página-contatos)
11. [Fluxo do Painel Admin](#11-fluxo-do-painel-admin)
12. [Fluxo de Upload](#12-fluxo-de-upload)
13. [Fluxo de Edição](#13-fluxo-de-edição)
14. [Fluxo de Exclusão](#14-fluxo-de-exclusão)
15. [Fluxo de Criação](#15-fluxo-de-criação)
16. [Fluxo das Páginas Institucionais](#16-fluxo-das-páginas-institucionais)
17. [Fluxo dos Links](#17-fluxo-dos-links)
18. [Fluxo de Autenticação](#18-fluxo-de-autenticação)

---

## 1. Visão Geral e Arquitetura

### Estrutura de Navegação

O app é dividido em duas áreas principais:

- **Site público** — qualquer visitante acessa, sem login. Rotas sob `<Layout>` (Header + Footer):
  - `/` — Home
  - `/portfolio` — Portfólio
  - `/disponiveis` — Artes disponíveis
  - `/loja` — Ateliê (peças)
  - `/cuidados` — Pré e Pós Tatuagem
  - `/depoimentos` — Depoimentos
  - `/pagina/:slug` — Página institucional dinâmica
  - `/contatos` — Links de contato (estilo Linktree)

- **Painel admin** — protegido por autenticação (ProtectedRoute). Rotas sem Layout:
  - `/admin` — Dashboard
  - `/admin/configuracoes` — Configurações do site
  - `/admin/portfolio` — Gerenciar portfólio
  - `/admin/disponiveis` — Gerenciar artes
  - `/admin/loja` — Gerenciar produtos
  - `/admin/cuidados` — Gerenciar cuidados
  - `/admin/depoimentos` — Moderar depoimentos
  - `/admin/paginas` — Gerenciar páginas
  - `/admin/paginas/nova` — Criar página
  - `/admin/paginas/:id` — Editar página
  - `/admin/contatos` — Gerenciar contatos

### Padrão de Dados

- Todas as listas são carregadas via **React Query** (`useQuery`) ao montar a página.
- Mutations (criar/editar/excluir) usam `useMutation` e invalidam as queries relevantes.
- Dados vêm de serviços em `src/services/` que abstraem o acesso ao banco.
- O usuário autenticado é fornecido por `AuthContext` (via `useAuth()`).

### Tema Visual

- Fundo preto (`--background: 0 0% 0%`), cor primária vermelho-laranja (`--primary: 14 96% 38%`).
- Fontes: `EB Garamond` (serif) para títulos, `Quicksand` (sans-serif) para corpo.
- Animações com `framer-motion` em entradas de página e elementos.

---

## 2. Fluxo da Home

**Rota:** `/` | **Arquivo:** `src/pages/Home.jsx`

### Passo a Passo

1. **Ao carregar a página**, o sistema faz 4 requisições em paralelo via React Query:
   - `siteSettingsService.list()` — busca configurações globais (pega o primeiro registro)
   - `portfolioService.filter({ featured: true }, '-created_date', 3)` — busca até 3 itens do portfólio marcados como destaque
   - `availableArtService.filter({ featured: true }, '-created_date', 3)` — busca até 3 artes disponíveis em destaque
   - `productService.list('-created_date', 3)` — busca até 3 produtos mais recentes

2. **Hero Section** (topo da página):
   - Exibe a **foto de perfil** da artista em formato oval (140×180px) à esquerda.
   - Se não houver foto, mostra um placeholder com texto "Foto".
   - Acima do nome, exibe o **logo KM** (imagem estática de `assets.kmLogo`).
   - Exibe o **nome da artista** (`settings.artist_name`) em grande destaque.
   - Exibe a **bio** (`settings.bio`) em texto menor.
   - Exibe um **botão do Instagram** que abre o link configurado em `settings.instagram_url`.
   - Animações: foto desliza da esquerda, nome/bio sobem de baixo.

3. **Botões de Navegação** (abaixo do hero):
   - Renderiza uma linha de botões circulares que navegam para as seções do site.
   - A ordem é fixa e pré-definida em `navOrder`:
     1. Sobre Mim (página institucional, slug `sobre-mim`) — só aparece se existir e estiver publicada
     2. Contatos → `/contatos`
     3. Portfólio → `/portfolio`
     4. Pré e Pós Tatuagem → `/cuidados`
     5. Disponíveis → `/disponiveis`
     6. Depoimentos → `/depoimentos`
     7. Anamnese (página institucional, slug `anamnese`) — só aparece se existir e estiver publicada
     8. Ateliê → `/loja`
   - Páginas institucionais **extras** (não previstas no `navOrder`) aparecem após os itens fixos.
   - Cada botão é um `<Link>` com estilo de borda que muda para vermelho ao passar o mouse.

4. **Portfolio Preview**:
   - Mostra os itens do portfólio marcados como `featured`.
   - Exibe título e imagem de cada trabalho.
   - Se não houver itens, mostra mensagem de placeholder.
   - Botão para ver o portfólio completo (`/portfolio`).

5. **Available Preview**:
   - Mostra as artes disponíveis marcadas como `featured`.
   - Botão para ver todas (`/disponiveis`).

6. **Shop Preview**:
   - Mostra os produtos mais recentes.
   - Botão para ver o ateliê completo (`/loja`).

### Comportamento de Estados

- **Carregando:** os dados iniciam como `[]` (array vazio), então os previews mostram placeholders até os dados chegarem.
- **Sem dados:** cada seção de preview exibe sua mensagem de "vazio".
- **Settings vazias:** o hero mostra "Seu Nome" e "Sua biografia aparecerá aqui..." como fallback.

---

## 3. Fluxo do Portfólio

**Rota:** `/portfolio` | **Arquivo:** `src/pages/Portfolio.jsx`

### Passo a Passo

1. **Ao carregar**, busca todos os itens do portfólio: `portfolioService.list('-created_date')` — ordenados do mais recente para o mais antigo.

2. **Botão "Voltar"** no topo que redireciona para `/` (Home).

3. **Título "Portfólio"** centralizado, animado ao entrar.

4. **Filtro de Categorias:**
   - O sistema extrai todas as categorias únicas dos itens.
   - Cria botões: "Todos" + uma categoria para cada valor único encontrado.
   - Se houver apenas "Todos" (nenhuma categoria definida nos itens), o filtro não aparece.
   - Ao clicar numa categoria, a lista filtra instantaneamente (sem recarregar a página).

5. **Galeria (grid masonry):**
   - Usa `columns-1` (mobile), `columns-2` (tablet), `columns-3` (desktop) — estilo masonry/pinterest.
   - Cada item mostra:
     - **ImageCarousel** — se houver múltiplas imagens (`image_urls`), exibe carrossel com setas e indicadores; se houver apenas `image_url`, mostra imagem única; se não houver imagens, não renderiza nada.
     - **Título** do trabalho.
     - **Descrição expansível** — mostra as primeiras 2 linhas com "Ler mais" para expandir o texto completo.

6. **Estado vazio:** se a categoria filtrada não tiver itens, mostra "Nenhum trabalho nesta categoria."

### Interação do Carrossel

- **Desktop:** setas esquerda/direita + indicadores (pontos) na parte inferior.
- **Mobile:** swipe horizontal — desliza para a esquerda para avançar, direita para voltar (threshold de 40px).
- A transição é suave (300ms ease-out).

---

## 4. Fluxo de Disponíveis

**Rota:** `/disponiveis` | **Arquivo:** `src/pages/Disponiveis.jsx`

### Passo a Passo

1. **Ao carregar**, busca artes disponíveis: `availableArtService.filter({ available: true }, '-created_date')` — apenas as marcadas como disponíveis, ordenadas das mais recentes.

2. **Botão "Voltar"** + **Título "Disponíveis"**.

3. **Filtro de Categorias** (mesmo comportamento do Portfólio).

4. **Filtro de Ordenação** (`SortFilter`):
   - Botão que abre um drawer (bottom sheet) com opções de ordenação.
   - Opções típicas: "Recentes", "Antigos", "Menor preço", "Maior preço".

5. **Grid de artes** (3 colunas no desktop, 1 no mobile):
   - Cada card mostra:
     - **Imagem** única (`image_url`) em formato quadrado com efeito de zoom ao passar o mouse.
     - **Título**.
     - **Descrição expansível** (2 linhas + "Ler mais").
     - **Preço** em reais (formato `R$ 0,00`) se existir.
     - **Botão "Desejo Reservar"** — botão de WhatsApp.

6. **Botão de WhatsApp:**
   - Ao clicar, abre o WhatsApp com uma mensagem pré-preenchida:
     ```
     Olá! Tenho interesse na seguinte arte disponível:

     Título: [título da arte]

     Descrição:
     [descrição]

     Valor: R$ [preço]

     Gostaria de reservar esta arte.
     ```
   - O número de WhatsApp vem das configurações do site (`whatsapp_number`).

7. **Estado vazio:** "Nenhuma arte disponível no momento."

---

## 5. Fluxo de Depoimentos

**Rota:** `/depoimentos` | **Arquivo:** `src/pages/Depoimentos.jsx`

### Passo a Passo

1. **Ao carregar**, busca depoimentos publicados: `testimonialService.filter({ published: true }, '-created_date', 50)` — até 50 depoimentos, apenas os aprovados pelo admin, dos mais recentes.

2. **Botão "Voltar"** + ícone de mensagem + **Título "Depoimentos"** + subtítulo.

3. **Formulário de envio** (seção "Compartilhe sua experiência"):
   - Campos:
     - **Nome** * (obrigatório)
     - **Avaliação** * (estrelas 1–5, obrigatório)
     - **Depoimento** * (textarea, obrigatório)
     - **Serviço realizado** (opcional, ex: "Tatuagem floral no antebraço")
     - **Fotos** (até 5 imagens, opcional) — usa `MultiImageUpload`
     - **Áudio** (opcional, formatos MP3/M4A/OGG/WAV) — upload direto para o Supabase
   - Validação: o botão "Enviar Depoimento" fica desabilitado até que nome, avaliação e texto sejam preenchidos.
   - Ao enviar:
     - Cria o depoimento com `published: false` e `verified: false` (não aparece publicamente até aprovação).
     - Mostra toast: "Depoimento enviado! Será publicado após aprovação."
     - Limpa o formulário.
     - Em caso de erro: toast "Erro ao enviar depoimento".

4. **Lista de depoimentos publicados:**
   - Cada card (`TestimonialCard`) mostra:
     - **Nome** do cliente + badge "Verificado" (se `verified: true`).
     - **Serviço** realizado (se preenchido).
     - **Estrelas** de avaliação.
     - **Texto** — se maior que 200 caracteres, mostra os primeiros 200 + "Ver mais" para expandir.
     - **Galeria de imagens** — se 1 imagem, ocupa toda a largura; se 2+, grid de 2 colunas. Clique abre **lightbox** (tela cheia).
     - **Player de áudio** — se houver `audio_url`, exibe um `<audio>` com controles.
     - **Data** formatada em pt-BR (ex: "15 de janeiro de 2026").

5. **Estado vazio:** "Ainda não há depoimentos publicados."

---

## 6. Fluxo do Ateliê (Loja)

**Rota:** `/loja` | **Arquivo:** `src/pages/Loja.jsx`

### Passo a Passo

1. **Ao carregar**, busca todos os produtos: `productService.list('-created_date')` — ordenados dos mais recentes.

2. **Botão "Voltar"** + **Título "Ateliê – Peças Disponíveis"**.

3. **Filtro de Ordenação** (`SortFilter`) — mesmo componente de Disponíveis.

4. **Grid de produtos** (3 colunas no desktop):
   - Cada card mostra:
     - **ImageCarousel** (múltiplas imagens via `image_urls`, ou `image_url` única).
     - **Título**.
     - **Descrição expansível**.
     - **Preço** em reais (se existir).
     - **Status** com cor:
       - "Disponível" (verde) → mostra botão **"Desejo Adquirir"** (WhatsApp)
       - "Sob encomenda" (amarelo) → mostra botão **"Encomendar"** (WhatsApp)
       - "Indisponível" (vermelho) → mostra botão **desabilitado** "Indisponível"
     - **Determinação do status:** se o produto tem campo `status`, usa-o; caso contrário, deriva de `available` (`false` → `indisponivel`, `true` → `disponivel`).

5. **Mensagens de WhatsApp:**
   - Disponível: "Gostaria de adquirir."
   - Sob encomenda: "Gostaria de encomendar."

6. **Estado vazio:** "Nenhum produto disponível no momento."

---

## 7. Fluxo da Página Sobre Mim

**Rota:** `/pagina/sobre-mim` | **Arquivo:** `src/pages/Pagina.jsx`

> Esta é uma **página institucional dinâmica** — não é uma página fixa no código, mas sim um registro da entidade `InstitutionPage` com slug `sobre-mim`.

### Passo a Passo

1. **Ao carregar**, o sistema extrai o `slug` da URL (`sobre-mim`) e busca: `institutionPageService.getBySlug('sobre-mim')`.

2. **Verificação de acesso:**
   - Se a página **não existe** ou está com `status = 'hidden'` e o usuário **não é admin** → mostra "Página não encontrada".
   - Se a página está `hidden` mas o usuário **é admin** → mostra a página com um **aviso amarelo**: "Esta página está oculta — visualização de administrador".

3. **Conteúdo renderizado:**
   - **Botão "Voltar"**.
   - **Imagem de capa** (se existir) — em formato oval, como a foto de perfil da Home.
   - **Título** da página em grande.
   - **Subtítulo** (se existir) em vermelho.
   - **Descrição curta** (se existir) em texto cinza.
   - **Botão personalizado** (se `button_text` e `button_url` preenchidos) — abre URL em nova aba (ou mesma aba, conforme `button_new_tab`).
   - **Separador** visual (`SectionDivider`).
   - **Blocos de conteúdo** — cada bloco é renderizado por `BlockRenderer`:
     - Título do bloco (h3)
     - Descrição/subtítulo (h4 em vermelho)
     - Texto (parágrafo, preserva quebras de linha)
     - Galeria de imagens (1 → coluna única; 2 → 2 colunas; 3+ → 2 colunas no mobile, 3 no desktop)
   - Entre cada bloco, um `SectionDivider`.
   - Se não houver blocos: "Conteúdo em breve."

### Como a página "Sobre Mim" é criada

- O admin cria uma página em `/admin/paginas/nova` com:
  - Título: "Sobre Mim"
  - Slug: `sobre-mim` (gerado automaticamente a partir do título, ou editado manualmente)
  - Blocos de conteúdo com a história, especialidades, etc.
  - Status: "Publicada" para aparecer na navegação da Home.

---

## 8. Fluxo da Página Pré e Pós Tatuagem

**Rota:** `/cuidados` | **Arquivo:** `src/pages/Cuidados.jsx`

### Passo a Passo

1. **Ao carregar**, busca todo o conteúdo de cuidados: `careContentService.list('order')` — ordenado pelo campo `order`.

2. **Botão "Voltar"** + **Título "Pré e Pós Tatuagem"**.

3. **Renderização por seção** — o sistema itera sobre 4 seções fixas nesta ordem:
   1. `pre` → "Cuidados Pré Tatuagem"
   2. `pos` → "Cuidados Pós Tatuagem"
   3. `direitos` → "Direitos de Imagem"
   4. `informacoes` → "Informações Importantes"

4. **Para cada seção:**
   - Filtra os itens cujo `section` corresponde.
   - Se não houver itens na seção, ela **não aparece** (return null).
   - Se houver, exibe:
     - **Título da seção** (h2 em vermelho, centralizado).
     - Para cada item dentro da seção:
       - **Título** (h3)
       - **Subtítulo** (se existir, em vermelho)
       - **Conteúdo** (parágrafo, preserva quebras de linha com `whitespace-pre-wrap`)
       - **Imagem** (se existir, centralizada, max 500px)
     - **Separador** (`SectionDivider`) ao final da seção.

5. **Estado vazio:** se não houver nenhum conteúdo em nenhuma seção, mostra "Conteúdo em breve. Edite pelo painel administrativo."

### Como o conteúdo é gerenciado

- O admin gerencia em `/admin/cuidados` (`AdminCuidados.jsx`).
- Cada item tem: `section` (pre/pos/direitos/informacoes), `title`, `subtitle`, `content`, `image_url`, `order`.

---

## 9. Fluxo da Anamnese

**Rota:** `/pagina/anamnese` | **Arquivo:** `src/pages/Pagina.jsx` (página institucional)

> A Anamnese é uma **página institucional dinâmica** com slug `anamnese`. A própria página de anamnese (com formulário) é renderizada como uma InstitutionPage.

### Passo a Passo

1. **O visitante acessa `/pagina/anamnese`** (via botão de navegação na Home, se a página estiver publicada).

2. **A página institucional é carregada** como qualquer outra (ver fluxo [Página Sobre Mim](#7-fluxo-da-página-sobre-mim)):
   - Exibe título, subtítulo, descrição, botão personalizado e blocos.
   - O admin pode configurar um **botão personalizado** na página de anamnese com:
     - Texto: "Preencher Anamnese"
     - URL: link para o formulário externo ou embedded

3. **O formulário de anamnese em si** é uma página/seção com muitos campos de saúde:
   - Dados pessoais: nome, data de nascimento, endereço, telefone, email, RG.
   - Questionário de saúde (todos com resposta "sim"/"nao" + campo de especificação):
     - Tratamento médico atual
     - Alergias
     - Cirurgia recente
     - Diabetes (tipo e se controlada)
     - Gestante (semanas)
     - Anemia, hipertensão/hipotensão, queloide, vitiligo
     - Marcapasso, cardiopatia
     - Convulsão/epilepsia
     - Uso de medicamentos (quais)
     - Distúrbio circulatório, hemofilia
     - Drogas/álcool, hepatite
     - Problemas de pele
     - Fumante, pele bronzeada
     - Tipo sanguíneo
     - Depressão/ansiedade
     - Alimentou nas últimas 24h
     - Outro problema
   - Consentimentos:
     - Aceita termos de cuidados pré
     - Aceita termos de cuidados pós
     - Autoriza uso de imagem
   - **Assinatura** (imagem desenhada e enviada por upload).
   - Local e tipo da tatuagem.

4. **Ao enviar:**
   - O registro é criado com `status: 'pendente'`.
   - O admin pode revisar e mudar para `status: 'revisada'`.
   - **Acesso aos dados:** apenas admins podem ver as anamneses (RLS restrita).

5. **Visibilidade na navegação:** a anamnese só aparece como botão na Home se a página institucional com slug `anamnese` estiver `published`.

---

## 10. Fluxo da Página Contatos

**Rota:** `/contatos` | **Arquivo:** `src/pages/Contatos.jsx`

### Passo a Passo

1. **Ao carregar**, busca os links visíveis: `linkItemService.filter({ visible: true }, 'order')` — apenas os marcados como visíveis, ordenados pelo campo `order`.

2. **Botão "Voltar"** + símbolo de estrela + **Título "Contatos"** + subtítulo "Conecte-se comigo".

3. **Lista de links** (estilo Linktree, um embaixo do outro):
   - Cada link é um card clicável que abre a URL em nova aba.
   - Para cada link, exibe:
     - **Ícone/avatar** à esquerda (3 possibilidades em ordem de prioridade):
       1. Se tem `image_url` → mostra imagem circular
       2. Se tem `icon` (nome de ícone lucide) → mostra ícone em fundo vermelho claro
       3. Se não tem nenhum → mostra ícone `ExternalLink` em fundo cinza
     - **Título** do link.
     - **Descrição** (se existir, truncada).
     - Ícone `ExternalLink` à direita.
   - Animação: cada link aparece com fade-in + slide-up em cascata (delay progressivo).

4. **Estado vazio:** "Nenhum contato disponível no momento."

---

## 11. Fluxo do Painel Admin

### 11.1 Dashboard

**Rota:** `/admin` | **Arquivo:** `src/pages/admin/AdminDashboard.jsx`

#### Passo a Passo

1. **Acesso protegido:** apenas usuários autenticados. Se não logado, redireciona para `/login`.
2. **Barra de navegação** (`AdminNav`) no topo, sticky, com links para todas as seções + "Ver Site" + "Sair".
3. **Saudação:** "Olá, [nome da artista]!" (se configurado).
4. **Grid de seções** (2 colunas no desktop):
   - Cada seção é um card clicável com ícone, título e descrição.
   - Seções: Página Inicial, Portfólio, Disponíveis, Ateliê, Pré e Pós Tattoo, Depoimentos, Páginas, Contatos.
5. Ao clicar numa seção, navega para a rota correspondente.

### 11.2 Configurações do Site

**Rota:** `/admin/configuracoes` | **Arquivo:** `src/pages/admin/AdminSettings.jsx`

#### Passo a Passo

1. Carrega as configurações atuais do site.
2. Formulário com:
   - **Foto de perfil** (upload via `ImageUpload`).
   - **Nome da artista**.
   - **Bio** (textarea).
   - **Instagram URL**.
   - **WhatsApp number**.
3. Botão "Salvar" atualiza o registro (ou cria se não existir).
4. Opção de **excluir conta** (com diálogo de confirmação).
5. Botão "Sair" para logout.

### 11.3 Gerenciar Portfólio

**Rota:** `/admin/portfolio` | **Arquivo:** `src/pages/admin/AdminPortfolio.jsx`

#### Passo a Passo

1. Lista todos os itens do portfólio em um grid.
2. Botão "Novo Item" abre um diálogo com formulário:
   - Título *, descrição, categoria, preço (se aplicável), imagem capa, imagens extras (até 5).
   - Checkbox "Destaque na Home".
3. Cada item tem botões de editar e excluir.
4. Ao salvar, invalida a query `portfolio-all` e `portfolio-featured` para atualizar a Home e a página de Portfólio.

### 11.4 Gerenciar Disponíveis e Ateliê

Seguem o mesmo padrão do Portfólio, com campos específicos:
- **Disponíveis:** título, descrição, preço, imagem, categoria, disponibilidade, destaque.
- **Ateliê:** título, descrição, preço, imagens (até 5), categoria, status (disponivel/indisponivel/sob_encomenda).

### 11.5 Gerenciar Cuidados

**Rota:** `/admin/cuidados` | **Arquivo:** `src/pages/admin/AdminCuidados.jsx`

- CRUD de itens de cuidado.
- Cada item: seção (pre/pos/direitos/informacoes), título, subtítulo, conteúdo, imagem, ordem.

### 11.6 Moderar Depoimentos

**Rota:** `/admin/depoimentos` | **Arquivo:** `src/pages/admin/AdminDepoimentos.jsx`

#### Passo a Passo

1. Lista **todos** os depoimentos (incluindo pendentes), ordenados dos mais recentes.
2. Cada depoimento mostra:
   - Nome + badge "Pendente" ou "Publicado".
   - Serviço (se preenchido).
   - Estrelas.
   - Texto completo.
   - Thumbnails das imagens.
3. Ações por depoimento:
   - **Publicar / Ocultar** (toggle `published`).
   - **Verificar / Remover selo** (toggle `verified`).
   - **Excluir**.
4. Ao agir, invalida `testimonials-all` e `testimonials-published` para atualizar a página pública.

### 11.7 Gerenciar Páginas

**Rota:** `/admin/paginas` | **Arquivo:** `src/pages/admin/AdminPaginas.jsx`

#### Passo a Passo

1. Lista todas as páginas institucionais, ordenadas por `menu_order`.
2. Cada página mostra:
   - Thumbnail da capa (se existir).
   - Título + badge "Publicada" ou "Oculta".
   - Slug e ordem.
3. Ações por página:
   - **Visualizar** (link para `/pagina/:slug`).
   - **Publicar/Ocultar** (toggle `status`).
   - **Editar** (link para `/admin/paginas/:id`).
   - **Excluir**.
4. Botão "Nova Página" → navega para `/admin/paginas/nova`.

### 11.8 Editor de Páginas

**Rota:** `/admin/paginas/nova` ou `/admin/paginas/:id` | **Arquivo:** `src/pages/admin/AdminPaginaEditor.jsx`

#### Passo a Passo

1. Se for edição (`:id`), carrega a página existente e preenche o formulário.
2. **Slug automático:** ao digitar o título, o slug é gerado automaticamente (lowercase, sem acentos, hifens no lugar de espaços). Se o admin editar o slug manualmente, a auto-geração para.
3. Campos do formulário:
   - **Título** * (obrigatório)
   - **Subtítulo** (opcional)
   - **Descrição curta** (textarea)
   - **Slug (URL)** — mostra preview da URL: `/pagina/[slug]`
   - **Imagem de capa** (upload)
   - **Blocos de conteúdo** — editor de blocos (ver [Fluxo das Páginas Institucionais](#16-fluxo-das-páginas-institucionais))
   - **Botão personalizado:** texto, URL, checkbox "abrir em nova aba"
   - **Status:** "Publicada" ou "Oculta (Rascunho)"
   - **Ordem no menu** (número)
4. Botão "Salvar Página" (desabilitado se não tiver título ou slug).
5. **Pré-visualização ao vivo:** se houver blocos, mostra uma preview abaixo do formulário com `BlockRenderer` + separadores.
6. Ao salvar, invalida as queries de páginas e volta para `/admin/paginas`.

### 11.9 Gerenciar Contatos

**Rota:** `/admin/contatos` | **Arquivo:** `src/pages/admin/AdminContatos.jsx`

#### Passo a Passo

1. Lista todos os contatos, ordenados por `order`.
2. Cada contato mostra:
   - Ícone/avatar (mesma lógica da página pública).
   - Título + URL.
   - Badge "Visível" ou "Oculto".
3. Ações por contato:
   - **Toggle visibilidade** (olho).
   - **Editar** (abre diálogo).
   - **Excluir**.
4. Botão "Novo Contato" abre um diálogo com formulário:
   - Título *, descrição, ícone (select com opções de ícones lucide), imagem (upload), URL *, ordem, checkbox "Visível".
5. Ao salvar, invalida `links-admin` e `links-visible`.

---

## 12. Fluxo de Upload

**Arquivos relevantes:** `src/components/admin/ImageUpload.jsx`, `src/components/testimonials/MultiImageUpload.jsx`, `src/lib/supabaseUpload.js`, `src/lib/compressImage.js`

### Passo a Passo (Upload de Imagem)

1. **Usuário clica** na área de upload (borda tracejada com ícone de upload).
2. **Abre o seletor de arquivos** do navegador (aceita `image/*`).
3. **Usuário seleciona um arquivo.**
4. **Compressão:** `compressImage(file)` é chamada — usa Canvas API para redimensionar/comprimir a imagem antes do upload.
5. **Upload:** `uploadToSupabase(compressed)` envia o arquivo para o bucket `media` no Supabase Storage.
6. **Retorno:** a função retorna a URL pública do arquivo.
7. **Atualização:** `onChange(file_url)` é chamado, atualizando o estado do formulário com a URL.
8. **Preview:** a imagem aparece na área de upload com um botão "X" para remover (passa o mouse para ver).
9. **Erro:** se o upload falhar, mostra "Falha no upload. Tente novamente."
10. **Loading:** durante o upload, mostra um spinner.

### Upload Múltiplo (MultiImageUpload)

- Usado em depoimentos e blocos de páginas.
- Permite até 5 imagens (parâmetro `max`).
- Grid de thumbnails com botão de remover em cada.
- Mesmo fluxo de compressão + upload para cada imagem.

### Upload de Áudio

- Usado no formulário de depoimentos.
- Aceita: MP3, M4A, OGG, WAV.
- **Sem compressão** — upload direto para o Supabase.
- Mostra player de áudio após o upload, com botão para remover.

---

## 13. Fluxo de Edição

### Padrão Geral

Todas as telas de edição do admin seguem o mesmo padrão:

1. **Lista de itens** é exibida na página principal.
2. **Usuário clica em "Editar"** (ícone de lápis) em um item.
3. **Formulário é aberto** — seja em um diálogo (modal) ou em uma página de edição dedicada.
4. **Formulário é pré-preenchido** com os dados atuais do item.
5. **Usuário altera os campos** desejados.
6. **Usuário clica em "Salvar".**
7. **Mutation é executada:** `service.update(id, formData)`.
8. **Em caso de sucesso:**
   - As queries relevantes são invalidadas (lista volta a ser buscada).
   - O diálogo fecha (se aplicável) ou o usuário é redirecionado.
   - A lista atualizada aparece.
9. **Em caso de erro:** o erro é propagado (sem try/catch, conforme padrão do projeto).

### Exemplos

- **Portfólio/Disponíveis/Ateliê/Cuidados:** diálogo modal com formulário.
- **Páginas institucionais:** página dedicada (`/admin/paginas/:id`).
- **Depoimentos:** não há edição de conteúdo — apenas toggle de `published` e `verified`.
- **Contatos:** diálogo modal.

---

## 14. Fluxo de Exclusão

### Padrão Geral

1. **Usuário clica no botão de excluir** (ícone de lixeira) em um item.
2. **Exclusão imediata** — não há diálogo de confirmação na maioria dos casos (exceção: "Excluir conta" em Configurações).
3. **Mutation é executada:** `service.delete(id)`.
4. **Em caso de sucesso:**
   - As queries relevantes são invalidadas.
   - O item desaparece da lista.
5. **Em caso de erro:** o erro é propagado.

### Considerações

- ⚠️ A exclusão é **permanente** e **sem confirmação** (exceto exclusão de conta).
- Arquivos no Supabase Storage **não são removidos** automaticamente quando o registro é excluído — ficam órfãos no bucket.

---

## 15. Fluxo de Criação

### Padrão Geral

1. **Usuário clica em "Novo Item"** (botão com ícone de `+`).
2. **Formulário é aberto** — diálogo ou página dedicada.
3. **Formulário começa vazio** (estado inicial definido por um objeto `emptyForm` ou `emptyItem`).
4. **Usuário preenche os campos** (campos obrigatórios marcados com `*`).
5. **Botão "Salvar"** é desabilitado até que os campos obrigatórios sejam preenchidos.
6. **Mutation é executada:** `service.create(formData)`.
7. **Em caso de sucesso:**
   - Queries são invalidadas.
   - Diálogo fecha ou usuário é redirecionado.
   - Item aparece na lista.

### Casos Especiais

- **Depoimentos (público):** qualquer visitante pode criar. O depoimento nasce com `published: false` e `verified: false`.
- **Anamnese (público):** qualquer visitante pode criar. Nasce com `status: 'pendente'`.
- **Páginas institucionais:** nascem com `status: 'hidden'` (rascunho). O admin precisa publicar manualmente.
- **Configurações do site:** se não houver registro, criar cria o primeiro; se houver, salvar atualiza o existente.

---

## 16. Fluxo das Páginas Institucionais

### Conceito

Páginas institucionais são um **CMS interno** — permitem que o admin crie páginas de conteúdo sem mexer no código. Cada página é identificada por um **slug único** e acessível em `/pagina/:slug`.

### Fluxo de Criação

1. Admin acessa `/admin/paginas` e clica em "Nova Página".
2. Preenche título → slug é auto-gerado (ex: "Sobre Mim" → "sobre-mim").
3. Opcionalmente edita o slug manualmente.
4. Adiciona **blocos de conteúdo**:
   - Cada bloco tem: título, descrição (subtítulo), texto, imagens (até 5).
   - Pode adicionar, remover e **reordenar** blocos (setas para cima/baixo).
5. Opcionalmente adiciona imagem de capa, botão personalizado.
6. Define status (Publicada/Oculta) e ordem no menu.
7. Salva.

### Fluxo de Visualização

1. Visitante acessa `/pagina/:slug`.
2. Sistema busca a página por slug.
3. Verifica status:
   - `published` → qualquer um vê.
   - `hidden` → apenas admin vê (com aviso amarelo).
4. Renderiza: capa, título, subtítulo, descrição, botão, blocos.

### Fluxo de Navegação

1. A Home carrega todas as páginas `published` em ordem de `menu_order`.
2. Botões de navegação são gerados:
   - Páginas com slug `sobre-mim` e `anamnese` têm posições fixas na ordem.
   - Outras páginas aparecem após os itens fixos.
3. Se uma página for `hidden`, o botão desaparece da navegação automaticamente.

### Editor de Blocos (PaginaBlockEditor)

- **Adicionar bloco:** botão tracejado no final.
- **Cada bloco** mostra seu número ("Bloco 1", "Bloco 2"...).
- **Reordenar:** setas para cima (desabilitada no primeiro) e para baixo (desabilitada no último).
- **Remover:** botão de lixeira.
- Campos: título, descrição, texto (textarea), imagens (MultiImageUpload, até 5).

### Renderização de Blocos (BlockRenderer)

- **Título** (h3)
- **Descrição** (h4 em vermelho)
- **Texto** (parágrafo, preserva quebras de linha)
- **Imagens** em grid:
  - 1 imagem → 1 coluna
  - 2 imagens → 2 colunas
  - 3+ imagens → 2 colunas (mobile) / 3 colunas (desktop)

---

## 17. Fluxo dos Links

### Conceito

Links são itens da página "Contatos" (estilo Linktree). Cada link tem título, URL, ícone e ordem.

### Fluxo de Criação (Admin)

1. Admin acessa `/admin/contatos` e clica em "Novo Contato".
2. Diálogo abre com formulário:
   - **Título** * (ex: "Instagram")
   - **Descrição** (opcional)
   - **Ícone** — select com opções de ícones lucide-react (Instagram, MessageCircle, Mail, etc.) ou "Nenhum"
   - **Imagem** (upload opcional — se tiver, substitui o ícone)
   - **URL** * (ex: "https://instagram.com/...")
   - **Ordem** (número)
   - **Visível** (checkbox)
3. Salva → link aparece na lista.

### Fluxo de Visualização (Público)

1. Visitante acessa `/contatos`.
2. Sistema busca links com `visible: true`, ordenados por `order`.
3. Renderiza cada link como um card clicável:
   - Ícone/avatar (prioridade: imagem > ícone lucide > fallback ExternalLink)
   - Título + descrição
   - Abre URL em nova aba ao clicar.

### Fluxo de Edição

1. Admin clica em "Editar" (lápis) num link.
2. Diálogo abre pré-preenchido.
3. Altera campos e salva.

### Fluxo de Exclusão

1. Admin clica na lixeira.
2. Link é removido imediatamente.

### Toggle de Visibilidade

- Admin clica no ícone de olho.
- Se visível → fica oculto (desaparece da página pública).
- Se oculto → fica visível (aparece na página pública).
- Não exige reload — atualização é instantânea via React Query.

---

## 18. Fluxo de Autenticação

### Visão Geral

O app tem duas áreas: **pública** (sem login) e **admin** (protegida). A autenticação é gerenciada pelo `AuthContext`.

### Fluxo de Login

1. **Visitante tenta acessar uma rota admin** (ex: `/admin`).
2. **ProtectedRoute** verifica se o usuário está autenticado:
   - Se **sim** → permite acesso.
   - Se **não** → redireciona para `/login`.
3. **Página de Login** (`src/pages/Login.jsx`):
   - Campos: email + senha.
   - Botão "Entrar".
   - Botão "Entrar com Google" (OAuth).
   - Link "Esqueci a senha".
4. Ao submeter:
   - `authService.login(email, password)` é chamado.
   - Em caso de **sucesso**: token é definido, usuário é redirecionado para `/admin` (ou URL de origem).
   - Em caso de **erro**: mensagem de erro inline (email/senha inválidos).

### Fluxo de Registro

1. Visitante clica em "Registrar" (link na página de login).
2. Página de Registro (`src/pages/Register.jsx`):
   - Campos: email + senha + confirmação de senha.
   - Botão "Registrar".
   - Botão "Entrar com Google".
3. Ao submeter:
   - `authService.register({ email, password })` é chamado.
   - O registro **não loga automaticamente** — o usuário fica "não verificado".
   - Um **código OTP** é enviado por email.
   - Usuário é levado para a etapa de verificação OTP.
4. **Verificação OTP:**
   - Usuário digita o código recebido.
   - `authService.verifyOtp({ email, otpCode })` é chamado.
   - Em caso de sucesso: token é definido, usuário é redirecionado para `/`.
   - Botão "Reenviar código" disponível.

### Fluxo de Recuperação de Senha

1. Na página de login, clique em "Esqueci a senha".
2. Página `ForgotPassword.jsx`:
   - Campo: email.
   - Ao submeter: `authService.resetPasswordRequest(email)` é chamado.
   - **Sempre mostra sucesso genérico** (por segurança, não revela se o email existe).
3. Email é enviado com link de reset.
4. Usuário clica no link → vai para `/reset-password?token=...`.
5. Página `ResetPassword.jsx`:
   - Lê o token da URL.
   - Campos: nova senha + confirmação.
   - Ao submeter: `authService.resetPassword({ resetToken, newPassword })`.
   - Em caso de sucesso: redireciona para `/login`.

### Fluxo de Logout

1. Admin clica em "Sair" na barra de navegação do admin.
2. `authService.logout()` é chamado:
   - Limpa o token.
   - Redireciona para a página de login (ou URL configurada).
3. Usuário volta a ser anônimo.

### Fluxo de Verificação de Sessão

1. Ao carregar qualquer página, `AuthContext` executa `checkAppState()`:
   - Verifica as configurações públicas do app.
   - Se houver token, chama `checkUserAuth()`:
     - `db.auth.me()` retorna o usuário atual.
     - Define `user`, `isAuthenticated = true`.
   - Se não houver token, marca como não autenticado.
2. Durante o carregamento, mostra um spinner em tela cheia.
3. Se o token estiver expirado (401/403), define erro de autenticação.

### Proteção de Rotas

- **Rotas públicas:** sob `<Layout>`, acessíveis sem login.
- **Rotas admin:** sob `<ProtectedRoute>`, requerem autenticação.
- `ProtectedRoute` usa `useAuth()` para verificar `isAuthenticated`.
- Se não autenticado, redireciona para `/login` com `<Navigate to="/login" replace />`.

### Verificação de Role Admin

- O `AuthContext` fornece `user` que contém `role`.
- Páginas admin verificam `user?.role === 'admin'` implicitamente (o backend restringe via RLS).
- A página `Pagina.jsx` verifica explicitamente: `const isAdmin = user?.role === 'admin'` para permitir preview de páginas ocultas.

---

## Resumo de Componentes Compartilhados

| Componente | Arquivo | Função |
|---|---|---|
| `Layout` | `src/components/Layout.jsx` | Wrapper com Header + Footer para páginas públicas |
| `Header` | `src/components/Header.jsx` | Cabeçalho do site público |
| `Footer` | `src/components/Footer.jsx` | Rodapé do site público |
| `BackToHome` | `src/components/BackToHome.jsx` | Botão "Voltar" para `/` |
| `SectionDivider` | `src/components/SectionDivider.jsx` | Separador visual entre seções |
| `StarSymbol` | `src/components/StarSymbol.jsx` | Símbolo de estrela decorativo |
| `WhatsAppButton` | `src/components/WhatsAppButton.jsx` | Botão que abre WhatsApp com mensagem |
| `ImageCarousel` | `src/components/ImageCarousel.jsx` | Carrossel de imagens com swipe e setas |
| `ExpandableText` | `src/components/ExpandableText.jsx` | Texto truncado com "Ler mais/ler menos" |
| `SortFilter` | `src/components/SortFilter.jsx` | Filtro de ordenação em drawer |
| `ImageUpload` | `src/components/admin/ImageUpload.jsx` | Upload de imagem única (admin) |
| `MultiImageUpload` | `src/components/testimonials/MultiImageUpload.jsx` | Upload de múltiplas imagens |
| `AdminNav` | `src/components/admin/AdminNav.jsx` | Barra de navegação do painel admin |
| `BlockRenderer` | `src/components/paginas/BlockRenderer.jsx` | Renderiza um bloco de página institucional |
| `PaginaBlockEditor` | `src/components/paginas/PaginaBlockEditor.jsx` | Editor de blocos (admin) |
| `DynamicIcon` | `src/components/paginas/DynamicIcon.jsx` | Mapeia nomes de ícones para componentes lucide |
| `ProtectedRoute` | `src/components/ProtectedRoute.jsx` | Guarda rotas admin |

---

*Documento gerado em 2026-07-07. Referência: código-fonte em `src/pages/`, `src/components/`, `src/services/`, `src/lib/AuthContext.jsx`.*