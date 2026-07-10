import React from 'react';
import { Link } from 'react-router-dom';
import AdminNav from '../../components/admin/AdminNav';
import { useQuery } from '@tanstack/react-query';
import { siteSettingsService } from '@/services';
import { ImageIcon, ShoppingBag, Palette, Heart, Settings, MessageSquare, FileText, Link2 } from 'lucide-react';

const sections = [
  {
    icon: Settings,
    title: 'Página Inicial',
    desc: 'Foto de perfil, nome, biografia, redes sociais e textos da Home',
    path: '/admin/configuracoes',
  },
  {
    icon: ImageIcon,
    title: 'Portfólio',
    desc: 'Adicione e edite fotos dos seus trabalhos feitos',
    path: '/admin/portfolio',
  },
  {
    icon: Palette,
    title: 'Disponíveis',
    desc: 'Catálogo de artes disponíveis com preço e reserva',
    path: '/admin/disponiveis',
  },
  {
    icon: ShoppingBag,
    title: 'Ateliê – Peças Disponíveis',
    desc: 'Artesanatos, esculturas, pinturas, quadros e outras peças autorais',
    path: '/admin/loja',
  },
  {
    icon: Heart,
    title: 'Pré e Pós Tattoo',
    desc: 'Conteúdo de cuidados antes e depois da tatuagem',
    path: '/admin/cuidados',
  },

  {
    icon: MessageSquare,
    title: 'Depoimentos',
    desc: 'Aprove e gerencie depoimentos enviados pelos clientes',
    path: '/admin/depoimentos',
  },
  {
    icon: FileText,
    title: 'Páginas',
    desc: 'Crie e gerencie páginas institucionais (Sobre Mim, Anamnese, etc.)',
    path: '/admin/paginas',
  },
  {
    icon: Link2,
    title: 'Contatos',
    desc: 'Gerencie os contatos da página de Contatos (estilo Linktree)',
    path: '/admin/contatos',
  },
];

export default function AdminDashboard() {
  const { data: settingsList } = useQuery({
    queryKey: ['settings'],
    queryFn: () => siteSettingsService.list(),
    initialData: [],
  });
  const settings = settingsList[0] || {};

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-16">
        <div className="mb-10 text-center">
          <h1 className="font-heading text-4xl text-primary mb-3">Painel Administrativo</h1>
          <p className="font-body text-sm text-muted-foreground">
            Olá{settings.artist_name ? `, ${settings.artist_name}` : ''}! Selecione abaixo qual área do aplicativo deseja editar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.path}
                to={s.path}
                className="group flex items-start gap-4 p-5 border border-border hover:border-primary transition-colors bg-card hover:bg-secondary"
              >
                <div className="mt-0.5">
                  <Icon className="w-6 h-6 text-primary opacity-70 group-hover:opacity-100 transition-opacity" />
                </div>
                <div>
                  <h2 className="font-heading text-lg text-foreground group-hover:text-primary transition-colors mb-1">
                    {s.title}
                  </h2>
                  <p className="font-body text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}