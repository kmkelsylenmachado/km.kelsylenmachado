import React from 'react';
import { assets } from '@/config/assets';

export default function StarSymbol({ className = "", size = 40, onClick }) {
  return (
    <img
      src={assets.starSymbol}
      alt="Estrela de oito pontas"
      className={`cursor-pointer transition-opacity hover:opacity-80 ${className}`}
      style={{ width: size, height: 'auto' }}
      onClick={onClick}
    />
  );
}