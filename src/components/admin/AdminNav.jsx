import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authService } from '@/services';

const navItems = [
  { label: 'Início', path: '/admin' },
  { label: 'Página Inicial', path: '/admin/configuracoes' },
  { label: 'Portfólio', path: '/admin/portfolio' },
  { label: 'Disponíveis', path: '/admin/disponiveis' },
  { label: 'Ateliê', path: '/admin/loja' },
  { label: 'Cuidados', path: '/admin/cuidados' },
  { label: 'Depoimentos', path: '/admin/depoimentos' },
  { label: 'Páginas', path: '/admin/paginas' },
  { label: 'Contatos', path: '/admin/contatos' },
];

export default function AdminNav() {
  const location = useLocation();

  return (
    <nav
      className="border-b border-border bg-card sticky top-0 z-40"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="max-w-4xl mx-auto px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2.5 text-sm tracking-wide uppercase font-body whitespace-nowrap transition-colors rounded ${
                location.pathname === item.path
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="ml-auto flex items-center gap-4 pl-2">
            <Link
              to="/"
              className="text-sm text-muted-foreground hover:text-primary font-body tracking-wide uppercase whitespace-nowrap py-2.5"
            >
              Ver Site
            </Link>
            <button
              onClick={() => authService.logout()}
              className="text-sm text-muted-foreground hover:text-primary font-body tracking-wide uppercase whitespace-nowrap py-2.5"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}