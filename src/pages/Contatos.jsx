import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { linkItemService } from '@/services';
import BackToHome from '@/components/BackToHome';
import StarSymbol from '@/components/StarSymbol';
import DynamicIcon from '@/components/paginas/DynamicIcon';
import { ExternalLink } from 'lucide-react';

export default function Contatos() {
  const { data: items } = useQuery({
    queryKey: ['links-visible'],
    queryFn: () => linkItemService.filter({ visible: true }, 'order'),
    initialData: [],
  });

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 flex flex-col items-center">
      <div className="w-full max-w-md">
        <BackToHome />

        <div className="text-center mb-10">
          <StarSymbol size={56} />
          <h1 className="font-heading text-3xl text-foreground mt-4">Contatos</h1>
          <p className="font-body text-sm text-muted-foreground mt-1">
            Conecte-se comigo
          </p>
        </div>

        <div className="space-y-3">
          {items.length === 0 ? (
            <p className="text-center text-muted-foreground font-body py-12">
              Nenhum contato disponível no momento.
            </p>
          ) : (
            items.map((item, i) => (
              <motion.a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="flex items-center gap-3 bg-card border border-border hover:border-primary rounded-lg p-4 transition-colors group"
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-10 h-10 rounded-full object-cover border border-border flex-shrink-0"
                  />
                ) : item.icon ? (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <DynamicIcon name={item.icon} className="w-5 h-5 text-primary" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm text-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="font-body text-xs text-muted-foreground truncate">
                      {item.description}
                    </p>
                  )}
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
              </motion.a>
            ))
          )}
        </div>
      </div>
    </div>
  );
}