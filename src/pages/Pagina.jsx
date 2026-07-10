import React from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { institutionPageService } from '@/services';
import { useAuth } from '@/lib/AuthContext';
import BackToHome from '@/components/BackToHome';
import BlockRenderer from '@/components/paginas/BlockRenderer';
import SectionDivider from '@/components/SectionDivider';
import { ExternalLink, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Pagina() {
  const { slug } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const { data: page, isLoading } = useQuery({
    queryKey: ['pagina', slug],
    queryFn: () => institutionPageService.getBySlug(slug),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!page || (page.status !== 'published' && !isAdmin)) {
    return (
      <div className="min-h-screen pt-24 px-6 pb-16">
        <div className="max-w-3xl mx-auto text-center">
          <BackToHome />
          <h1 className="font-heading text-3xl text-muted-foreground mt-8">Página não encontrada</h1>
          <p className="font-body text-sm text-muted-foreground mt-2">
            A página que você procura não existe ou não está disponível.
          </p>
        </div>
      </div>
    );
  }

  const isPreview = page.status !== 'published';

  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-3xl mx-auto">
        <BackToHome />

        {isPreview && (
          <div className="flex items-center justify-center gap-2 mb-6 bg-yellow-500/10 border border-yellow-500/30 rounded-md py-2 px-4">
            <EyeOff className="w-4 h-4 text-yellow-500" />
            <span className="text-xs font-body text-yellow-500 tracking-wide">
              Esta página está oculta — visualização de administrador
            </span>
          </div>
        )}

        {page.cover_image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center mb-8"
          >
            <img
              src={page.cover_image}
              alt={page.title}
              className="object-cover border border-primary/30"
              style={{
                width: '140px',
                height: '180px',
                borderRadius: '50% / 45%',
              }}
            />
          </motion.div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl text-center text-primary mb-4"
        >
          {page.title}
        </motion.h1>

        {page.subtitle && (
          <p className="font-body text-primary text-sm text-center tracking-wide mb-4">
            {page.subtitle}
          </p>
        )}

        {page.short_description && (
          <p className="font-body text-muted-foreground text-center max-w-xl mx-auto leading-relaxed mb-8">
            {page.short_description}
          </p>
        )}

        {page.button_text && page.button_url && (
          <div className="text-center mb-8">
            <a
              href={page.button_url}
              target={page.button_new_tab ? '_blank' : '_self'}
              rel={page.button_new_tab ? 'noopener noreferrer' : ''}
            >
              <Button className="bg-primary text-white hover:bg-primary/90 font-body tracking-wider px-8 py-6 text-base h-auto">
                <ExternalLink className="w-5 h-5 mr-2" />
                {page.button_text}
              </Button>
            </a>
          </div>
        )}

        <SectionDivider />

        <div className="mt-8">
          {page.blocks && page.blocks.length > 0 ? (
            page.blocks.map((block) => (
              <div key={block.id}>
                <BlockRenderer block={block} />
                <SectionDivider />
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground font-body py-12">
              Conteúdo em breve.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}