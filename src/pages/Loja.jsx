import React, { useState } from 'react';
import { productService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import WhatsAppButton from '../components/WhatsAppButton';
import SortFilter, { sortItems } from '../components/SortFilter';
import BackToHome from '../components/BackToHome';
import ImageCarousel, { getItemImages } from '../components/ImageCarousel';
import ExpandableText from '../components/ExpandableText';

const statusConfig = {
  disponivel: { label: 'Disponível', color: 'text-green-400' },
  indisponivel: { label: 'Indisponível', color: 'text-red-400' },
  sob_encomenda: { label: 'Sob encomenda', color: 'text-yellow-400' },
};

export default function Loja() {
  const [sortBy, setSortBy] = useState('recentes');

  const { data: products } = useQuery({
    queryKey: ['shop-all'],
    queryFn: () => productService.list('-created_date'),
    initialData: [],
  });

  const sorted = sortItems(products, sortBy);

  const getStatus = (item) => {
    if (item.status) return item.status;
    return item.available === false ? 'indisponivel' : 'disponivel';
  };

  const buildMessage = (item, action) => {
    const price = item.price ? `R$ ${item.price.toFixed(2).replace('.', ',')}` : '';
    return `Olá! Tenho interesse no seguinte produto:\n\nProduto: ${item.title}\n\nDescrição:\n${item.description || ''}\n\nValor: ${price}\n\nGostaria de ${action}.`;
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
          Ateliê – Peças Disponíveis
        </motion.h1>

        <SortFilter value={sortBy} onChange={setSortBy} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map((item, i) => {
            const status = getStatus(item);
            const cfg = statusConfig[status];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="group"
              >
                <div className="aspect-square overflow-hidden mb-4">
                  <ImageCarousel
                    images={getItemImages(item)}
                    alt={item.title}
                    className="w-full h-full"
                  />
                </div>
                <h3 className="font-heading text-lg text-foreground mb-1">{item.title}</h3>
                <ExpandableText text={item.description} className="mb-2" />
                {item.price && (
                  <p className="font-body text-primary font-semibold text-lg mb-1">
                    R$ {item.price.toFixed(2).replace('.', ',')}
                  </p>
                )}
                <p className={`font-body text-xs tracking-widest uppercase mb-4 ${cfg.color}`}>
                  {cfg.label}
                </p>
                {status === 'disponivel' && (
                  <WhatsAppButton label="Desejo Adquirir" message={buildMessage(item, 'adquirir')} />
                )}
                {status === 'sob_encomenda' && (
                  <WhatsAppButton label="Encomendar" message={buildMessage(item, 'encomendar')} />
                )}
                {status === 'indisponivel' && (
                  <button
                    disabled
                    className="w-full border border-border text-muted-foreground font-body text-xs tracking-widest uppercase py-2 opacity-50 cursor-not-allowed"
                  >
                    Indisponível
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>

        {sorted.length === 0 && (
          <p className="text-center text-muted-foreground font-body py-20">
            Nenhum produto disponível no momento.
          </p>
        )}
      </div>
    </div>
  );
}