import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackToHome() {
  return (
    <Link
      to="/"
      title="Início"
      aria-label="Início"
      className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-xs tracking-widest uppercase font-body mb-8"
    >
      <ArrowLeft className="w-4 h-4" />
      Início
    </Link>
  );
}