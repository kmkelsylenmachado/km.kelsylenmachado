const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

/**
 * Centralização de todos os assets estáticos do projeto.
 *
 * Nenhum componente deve conter URLs de imagens diretamente —
 * todos devem importar deste arquivo.
 *
 * As imagens foram migradas de media.db.com para o diretório
 * local /public/images/, tornando o projeto autossuficiente.
 */

export const assets = {
  // Logos e símbolos
  starSymbol: '/images/star-symbol.svg',
  kmLogo: '/images/km-logo.svg',
  starDivider: '/images/star-divider.svg',

  // Favicon
  favicon: '/images/star-symbol.svg',
};

export default assets;
