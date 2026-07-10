import { supabase } from '@/lib/supabaseClient';

const SUPABASE_ENTITIES = {
  PortfolioItem: {
    table: 'portfolio_items',
    sortFields: {
      created_date: 'created_at',
    },
  },
  InstitutionPage: {
    table: 'institution_pages',
    sortFields: {
      menu_order: 'menu_order',
      created_date: 'created_at',
    },
  },
  AvailableArt: {
    table: 'available_arts',
    sortFields: {
      created_date: 'created_at',
    },
  },
  ShopProduct: {
    table: 'shop_products',
    sortFields: {
      created_date: 'created_at',
    },
  },
  CareContent: {
    table: 'care_contents',
    sortFields: {
      created_date: 'created_at',
    },
  },
  Testimonial: {
    table: 'testimonials',
    sortFields: {
      created_date: 'created_at',
    },
  },
  SiteSettings: {
    table: 'site_settings',
    sortFields: {
      created_date: 'created_at',
    },
  },
  LinkItem: {
    table: 'link_items',
    sortFields: {
      created_date: 'created_at',
    },
  },
  Anamnese: {
    table: 'anamneses',
    sortFields: {
      created_date: 'created_at',
    },
  },
};

const normalizeSort = (sort, sortFields = {}) => {
  if (!sort) return null;
  const descending = sort.startsWith('-');
  const rawField = descending ? sort.slice(1) : sort;
  return {
    field: sortFields[rawField] || rawField,
    ascending: !descending,
  };
};

const normalizeRecord = (record) => {
  if (!record) return record;
  return {
    ...record,
    created_date: record.created_date || record.created_at,
    updated_date: record.updated_date || record.updated_at,
  };
};

const cleanPayload = (data = {}) => {
  const payload = { ...data };
  delete payload.created_date;
  delete payload.updated_date;
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

const applyFilters = (queryBuilder, query = {}) => {
  return Object.entries(query || {}).reduce(
    (builder, [field, value]) => builder.eq(field, value),
    queryBuilder
  );
};

const runQuery = async (queryBuilder) => {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const { data, error } = await queryBuilder;
  if (error) throw error;
  return data;
};

const createSupabaseEntityService = ({ table, sortFields }) => {
  const buildListQuery = (query, sort, limit) => {
    let request = supabase.from(table).select('*');
    request = applyFilters(request, query);

    const normalizedSort = normalizeSort(sort, sortFields);
    if (normalizedSort) {
      request = request.order(normalizedSort.field, { ascending: normalizedSort.ascending });
    }

    if (limit) {
      request = request.limit(limit);
    }

    return request;
  };

  return {
    list: async (sort, limit) => {
      const data = await runQuery(buildListQuery(null, sort, limit));
      return data.map(normalizeRecord);
    },
    filter: async (query, sort, limit) => {
      const data = await runQuery(buildListQuery(query, sort, limit));
      return data.map(normalizeRecord);
    },
    get: async (id) => {
      const data = await runQuery(supabase.from(table).select('*').eq('id', id).single());
      return normalizeRecord(data);
    },
    create: async (data) => {
      const created = await runQuery(
        supabase.from(table).insert(cleanPayload(data)).select('*').single()
      );
      return normalizeRecord(created);
    },
    update: async (id, data) => {
      const updated = await runQuery(
        supabase.from(table).update(cleanPayload(data)).eq('id', id).select('*').single()
      );
      return normalizeRecord(updated);
    },
    delete: async (id) => {
      await runQuery(supabase.from(table).delete().eq('id', id));
      return true;
    },
    bulkCreate: async (data) => {
      const created = await runQuery(
        supabase.from(table).insert(data.map(cleanPayload)).select('*')
      );
      return created.map(normalizeRecord);
    },
    updateMany: async (query, update) => {
      const updated = await runQuery(
        applyFilters(supabase.from(table).update(cleanPayload(update)), query).select('*')
      );
      return updated.map(normalizeRecord);
    },
    deleteMany: async (query) => {
      await runQuery(applyFilters(supabase.from(table).delete(), query));
      return true;
    },
  };
};

export function createEntityService(entityName) {
  const supabaseEntity = SUPABASE_ENTITIES[entityName];
  if (!supabaseEntity) {
    throw new Error(`No Supabase mapping configured for entity: ${entityName}`);
  }

  return createSupabaseEntityService(supabaseEntity);
}
