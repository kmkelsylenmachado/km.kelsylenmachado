import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { institutionPageService } from '@/services';

const navOrder = [
  { type: 'page', slug: 'sobre-mim' },
  { type: 'static', label: 'Contatos', path: '/contatos' },
  { type: 'static', label: 'Portfólio', path: '/portfolio' },
  { type: 'static', label: 'Pré e Pós Tatuagem', path: '/cuidados' },
  { type: 'static', label: 'Disponíveis', path: '/disponiveis' },
  { type: 'static', label: 'Depoimentos', path: '/depoimentos' },
  { type: 'page', slug: 'anamnese' },
  { type: 'static', label: 'Ateliê – Peças Disponíveis', path: '/loja' },
];

export default function NavigationButtons() {
  const { data: pages } = useQuery({
    queryKey: ['paginas-published-nav'],
    queryFn: () => institutionPageService.filter({ status: 'published' }, 'menu_order'),
    initialData: [],
  });

  const orderedItems = navOrder
    .filter(item => item.type === 'static' || pages.some(p => p.slug === item.slug))
    .map(item => {
      if (item.type === 'static') return { label: item.label, path: item.path };
      const page = pages.find(p => p.slug === item.slug);
      return { label: page.title, path: `/pagina/${page.slug}` };
    });

  const extraPages = pages
    .filter(p => !navOrder.some(n => n.slug === p.slug))
    .map(p => ({ label: p.title, path: `/pagina/${p.slug}` }));

  const allItems = [...orderedItems, ...extraPages];

  return (
    <section className="px-6 py-6">
      <div className="max-w-md mx-auto flex flex-wrap justify-center gap-3">
        {allItems.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(i * 0.08, 0.6) }}
          >
            <Link
              to={item.path}
              className="block border border-border text-foreground text-center py-3 px-2 text-xs tracking-widest uppercase font-body hover:border-primary hover:text-primary transition-all duration-300"
            >
              {item.label}
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}