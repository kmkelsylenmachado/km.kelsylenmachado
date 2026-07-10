/**
 * Configuração central do aplicativo.
 *
 * Centraliza todas as informações de negócio e infraestrutura
 * que antes estavam espalhadas pelos componentes.
 *
 * Ao migrar para um projeto independente, ajuste apenas este arquivo.
 */

export const appConfig = {
  // Identidade do site
  siteName: 'KM Kelsylen Machado',
  siteTitle: 'KM Kelsylen Machado — Tattoo & Arte',
  siteDescription: 'Portfólio de tatuagens, artes disponíveis e ateliê de peças autorais.',

  // Contato
  whatsappNumber: '5512920008407',
  whatsappDefaultMessage: 'Olá! Gostaria de solicitar um orçamento.',
  email: '',

  // Redes sociais
  social: {
    instagram: 'https://www.instagram.com/km.kelsylenmachado/',
    tiktok: 'https://www.tiktok.com/@km.kelsylenmachado',
  },

  // Supabase (Storage e futura migração de DB/Auth)
  // Após exportar: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || 'https://vkeeamtluikdiuqgykzq.supabase.co',
    publishableKey: import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_x-0kjXLnb46YxlwcnUOhNw_y0M3_VPg',
    bucket: import.meta.env.VITE_SUPABASE_BUCKET || 'media',
  },

  // WhatsApp helper — monta URL com mensagem opcional
  getWhatsAppUrl(message = appConfig.whatsappDefaultMessage) {
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  },
};

export default appConfig;