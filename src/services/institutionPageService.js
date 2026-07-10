/**
 * Serviço para páginas institucionais.
 *
 * Serializa/deserializa blocks_data (JSON string) de forma transparente,
 * permitindo que páginas e componentes trabalhem com arrays de blocos.
 *
 * Ao migrar para Supabase, basta trocar a implementação de baseEntityService.
 */
import { createEntityService } from './baseEntityService';

const base = createEntityService('InstitutionPage');

const defaultInstitutionPages = [
  {
    title: 'Sobre Mim',
    subtitle: '',
    short_description: '',
    blocks: [],
    cover_image: '',
    button_text: '',
    button_url: '',
    button_new_tab: true,
    status: 'published',
    menu_order: 1,
    slug: 'sobre-mim',
  },
  {
    title: 'Anamnese',
    subtitle: '',
    short_description: '',
    blocks: [],
    cover_image: '',
    button_text: '',
    button_url: '',
    button_new_tab: true,
    status: 'published',
    menu_order: 7,
    slug: 'anamnese',
  },
];

let defaultInstitutionPagesInitialized = false;

const ensureDefaultInstitutionPages = async () => {
  if (defaultInstitutionPagesInitialized) return;

  const existingPages = await base.filter({ status: 'published' }, 'menu_order');
  const existingSlugs = new Set(existingPages.map((page) => page.slug));
  const missingPages = defaultInstitutionPages.filter((page) => !existingSlugs.has(page.slug));

  if (missingPages.length > 0) {
    await Promise.all(missingPages.map((page) => base.create(serializePage(page))));
  }

  defaultInstitutionPagesInitialized = true;
};

const parsePage = (page) => {
  if (!page) return page;
  try {
    return { ...page, blocks: page.blocks_data ? JSON.parse(page.blocks_data) : [] };
  } catch {
    return { ...page, blocks: [] };
  }
};

const serializePage = (data) => {
  const { blocks, ...rest } = data;
  return { ...rest, blocks_data: blocks ? JSON.stringify(blocks) : '[]' };
};

export const institutionPageService = {
  list: async (sort, limit) => {
    await ensureDefaultInstitutionPages();
    return (await base.list(sort, limit)).map(parsePage);
  },
  filter: async (query, sort, limit) => {
    await ensureDefaultInstitutionPages();
    return (await base.filter(query, sort, limit)).map(parsePage);
  },
  get: async (id) => parsePage(await base.get(id)),
  getBySlug: async (slug) => {
    await ensureDefaultInstitutionPages();
    const items = await base.filter({ slug });
    return items[0] ? parsePage(items[0]) : null;
  },
  create: async (data) => parsePage(await base.create(serializePage(data))),
  update: async (id, data) => parsePage(await base.update(id, serializePage(data))),
  delete: (id) => base.delete(id),
};

export default institutionPageService;