import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import StarSymbol from './StarSymbol';
import { appConfig } from '@/config/appConfig';

export default function Footer() {
  const [clickCount, setClickCount] = useState(0);
  const clickTimer = useRef(null);
  const navigate = useNavigate();

  const handleStarClick = () => {
    if (clickTimer.current) clearTimeout(clickTimer.current);
    setClickCount(prev => {
      const next = prev + 1;
      if (next >= 7) {
        navigate('/admin');
        return 0;
      }
      clickTimer.current = setTimeout(() => setClickCount(0), 1500);
      return next;
    });
  };

  return (
    <footer className="py-12 px-6 border-t border-border">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <button onClick={handleStarClick} className="cursor-pointer">
          <StarSymbol size={64} />
        </button>
        <div className="flex items-center gap-6">
          <a
            href={appConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors text-sm font-body tracking-wide"
          >
            Instagram
          </a>
          <a
            href={appConfig.getWhatsAppUrl('Olá!')}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors text-sm font-body tracking-wide"
          >
            WhatsApp
          </a>
          <a
            href={appConfig.social.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors text-sm font-body tracking-wide"
          >
            TikTok
          </a>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-8 text-center">
        <p className="text-muted-foreground text-xs font-body tracking-widest uppercase">
          © {new Date().getFullYear()} — Todos os direitos reservados
        </p>
      </div>
    </footer>
  );
}