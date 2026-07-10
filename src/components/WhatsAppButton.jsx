import React from 'react';
import { Button } from '@/components/ui/button';
import { appConfig } from '@/config/appConfig';

export default function WhatsAppButton({ label, message, className = "" }) {
  const url = appConfig.getWhatsAppUrl(message);

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      <Button
        variant="outline"
        className="border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300 font-body text-xs tracking-widest uppercase w-full"
      >
        {label}
      </Button>
    </a>
  );
}