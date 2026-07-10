import React, { useState } from 'react';
import { portfolioService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import BackToHome from '../components/BackToHome';
import ImageCarousel, { getItemImages } from '../components/ImageCarousel';
import ExpandableText from '../components/ExpandableText';

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('Todos');

  const { data: items } = useQuery({
    queryKey: ['portfolio-all'],
    queryFn: () => portfolioService.list('-created_date'),
    initialData: [],
  });

  const categories = ['Todos', ...new Set(items.map(i => i.category).filter(Boolean))];
  const filtered = activeCategory === 'Todos' ? items : items.filter(i => i.category === activeCategory);

  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-6xl mx-auto">
        <BackToHome />
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl text-center text-primary mb-12"
        >
          Portfólio
        </motion.h1>

        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs tracking-widest uppercase font-body px-4 py-2 border transition-all duration-300 ${
                  activeCategory === cat
                    ? 'border-primary text-primary bg-primary/10'
                    : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Gallery Grid */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
          {filtered.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="break-inside-avoid group"
            >
              <div className="overflow-hidden relative aspect-square">
                <ImageCarousel
                  images={getItemImages(item)}
                  alt={item.title}
                  className="w-full h-full"
                />
              </div>
              <div className="mt-3">
                <h3 className="font-heading text-lg text-foreground mb-1">{item.title}</h3>
                <ExpandableText text={item.description} />
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground font-body py-20">
            Nenhum trabalho nesta categoria.
          </p>
        )}
      </div>
    </div>
  );
}