import React from 'react';
import { careContentService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import BackToHome from '../components/BackToHome';
import SectionDivider from '../components/SectionDivider';

const sectionLabels = {
  pre: 'Cuidados Pré Tatuagem',
  pos: 'Cuidados Pós Tatuagem',
  direitos: 'Direitos de Imagem',
  informacoes: 'Informações Importantes',
};

export default function Cuidados() {
  const { data: contents } = useQuery({
    queryKey: ['care-content'],
    queryFn: () => careContentService.list('order'),
    initialData: [],
  });

  const sections = ['pre', 'pos', 'direitos', 'informacoes'];

  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-3xl mx-auto">
        <BackToHome />
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl text-center text-primary mb-16"
        >
          Pré e Pós Tatuagem
        </motion.h1>

        {sections.map(section => {
          const sectionContent = contents.filter(c => c.section === section);
          if (sectionContent.length === 0) return null;

          return (
            <motion.section
              key={section}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <h2 className="font-heading text-2xl md:text-3xl text-primary mb-8 text-center">
                {sectionLabels[section]}
              </h2>

              {sectionContent.map(item => (
                <div key={item.id} className="mb-8">
                  <h3 className="font-heading text-xl text-foreground mb-2">{item.title}</h3>
                  {item.subtitle && (
                    <h4 className="font-body text-primary text-sm mb-3 tracking-wide">{item.subtitle}</h4>
                  )}
                  {item.content && (
                    <p className="font-body text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {item.content}
                    </p>
                  )}
                  {item.image_url && (
                    <img src={item.image_url} alt={item.title} className="mt-4 w-full max-w-lg mx-auto" />
                  )}
                </div>
              ))}

              <SectionDivider />
            </motion.section>
          );
        })}

        {contents.length === 0 && (
          <p className="text-center text-muted-foreground font-body py-20">
            Conteúdo em breve. Edite pelo painel administrativo.
          </p>
        )}
      </div>
    </div>
  );
}