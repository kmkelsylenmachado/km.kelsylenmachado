import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SectionDivider from '../SectionDivider';
import ImageCarousel, { getItemImages } from '../ImageCarousel';

export default function PortfolioPreview({ items }) {
  const featured = items.slice(0, 2);

  return (
    <section className="px-6 py-4">
      <SectionDivider />
      <div className="max-w-5xl mx-auto">
        <h2 className="font-heading text-3xl md:text-4xl text-center mb-8 text-primary">
          Portfólio
        </h2>

        {featured.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:gap-8">
            {featured.map((item, i) => {
              const images = getItemImages(item);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="group"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-muted-foreground font-body text-sm">
            Nenhum trabalho em destaque ainda.
          </p>
        )}

        <div className="text-center mt-10">
          <Link
            to="/portfolio"
            className="inline-block border border-primary text-primary px-8 py-3 text-xs tracking-widest uppercase font-body hover:bg-primary hover:text-white transition-all duration-300"
          >
            Ver Mais
          </Link>
        </div>
      </div>
    </section>
  );
}