import React, { useState } from 'react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { ChevronDown } from 'lucide-react';

export default function DrawerSelect({ value, onChange, options, placeholder, className }) {
  const [open, setOpen] = useState(false);
  const selected = options.find(opt => opt.value === value);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button
          className={`flex items-center justify-between gap-2 bg-secondary border border-border text-foreground font-body text-xs tracking-widest uppercase pl-4 pr-3 py-2 focus:outline-none focus:border-primary cursor-pointer transition-colors ${className || ''}`}
        >
          {selected ? selected.label : placeholder || 'Selecionar'}
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </button>
      </DrawerTrigger>
      <DrawerContent className="bg-card border-border">
        <DrawerHeader>
          <DrawerTitle className="font-heading text-primary text-center">Selecionar</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-6 space-y-1">
          {options.map(opt => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`w-full text-left px-4 py-3 font-body text-sm transition-colors ${
                opt.value === value
                  ? 'text-primary bg-primary/10 border-l-2 border-primary'
                  : 'text-foreground hover:bg-secondary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}