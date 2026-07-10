import React, { useState } from 'react';
import { availableArtService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import WhatsAppButton from '../components/WhatsAppButton';
import SortFilter, { sortItems } from '../components/SortFilter';
import BackToHome from '../components/BackToHome';
import ExpandableText from '../components/ExpandableText';

export default function Disponiveis() {
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [sortBy, setSortBy] = useState('recentes');

  const { data: items } = useQuery({
    queryKey: ['available-all'],
    queryFn: () => availableArtService.filter({ available: true }, '-created_date'),
    initialData: [],
  });

  const categories = ['Todos', ...new Set(items.map(i => i.category).filter(Boolean))];
  const filtered = activeCategory === 'Todos' ? items : items.filter(i => i.category === activeCategory);
  const sorted = sortItems(filtered, sortBy);

  const buildMessage = (item) => {
    const price = item.price ? `R$ ${item.price.toFixed(2).replace('.', ',')}` : '';
    return `Olá! Tenho interesse na seguinte arte disponível:\n\nTítulo: ${item.title}\n\nDescrição:\n${item.description || ''}\n\nValor: ${price}\n\nGostaria de reservar esta arte.`;
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-6xl mx-auto">
        <BackToHome />
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl text-center text-primary mb-12"
        >
          Disponíveis
        </motion.h1>

        {categories.length > 1 && (
          <div className="flex flex-wrap justify-center gap-3 mb-8">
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

        <SortFilter value={sortBy} onChange={setSortBy} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group"
            >
              <div className="aspect-square overflow-hidden mb-4">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="font-heading text-lg text-foreground mb-1">{item.title}</h3>
              <ExpandableText text={item.description} className="mb-2" />
              {item.price && (
                <p className="font-body text-primary font-semibold text-lg mb-4">
                  R$ {item.price.toFixed(2).replace('.', ',')}
                </p>
              )}
              <WhatsAppButton
                label="Desejo Reservar"
                message={buildMessage(item)}
              />
            </motion.div>
          ))}
        </div>

        {sorted.length === 0 && (
          <p className="text-center text-muted-foreground font-body py-20">
            Nenhuma arte disponível no momento.
          </p>
        )}
      </div>
    </div>
  );
}