import React from 'react';
import { assets } from '@/config/assets';

export default function SectionDivider() {
  return (
    <div className="flex items-center justify-center py-5 gap-4">
      <div className="flex-1 h-px bg-border opacity-40 max-w-32" />
      <img src={assets.starDivider} alt="✴" style={{ width: 29, height: 'auto', opacity: 0.85 }} />
      <div className="flex-1 h-px bg-border opacity-40 max-w-32" />
    </div>
  );
}