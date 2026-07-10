import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Image, Heart, ShoppingBag, MessageSquare } from 'lucide-react';

const tabs = [
  { label: 'Início', path: '/', icon: Home },
  { label: 'Portfólio', path: '/portfolio', icon: Image },
  { label: 'Disponíveis', path: '/disponiveis', icon: Heart },
  { label: 'Ateliê', path: '/loja', icon: ShoppingBag },
  { label: 'Depoimentos', path: '/depoimentos', icon: MessageSquare },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around px-1 py-2">
        {tabs.map(tab => {
          const active = location.pathname === tab.path;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center gap-1 px-2 py-1 transition-colors ${
                active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-wide uppercase font-body">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}