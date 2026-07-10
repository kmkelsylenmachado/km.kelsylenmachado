import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const getItemImages = (item) => {
  if (item.image_urls && item.image_urls.length > 0) return item.image_urls;
  if (item.image_url) return [item.image_url];
  return [];
};

export default function ImageCarousel({ images = [], alt = '', className = '' }) {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);

  if (!images || images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <img src={images[0]} alt={alt} className="w-full h-full object-cover" />
      </div>
    );
  }

  const prev = (e) => { e?.stopPropagation(); setIndex(i => (i === 0 ? images.length - 1 : i - 1)); };
  const next = (e) => { e?.stopPropagation(); setIndex(i => (i === images.length - 1 ? 0 : i + 1)); };

  const handleTouchStart = (e) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { if (diff > 0) next(); else prev(); }
    setTouchStart(null);
  };

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((img, i) => (
          <div key={i} className="w-full h-full flex-shrink-0">
            <img src={img} alt={`${alt} ${i + 1}`} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      <button
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 p-1.5 rounded-full transition-colors z-10"
        aria-label="Anterior"
      >
        <ChevronLeft className="w-4 h-4 text-white" />
      </button>
      <button
        onClick={next}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 p-1.5 rounded-full transition-colors z-10"
        aria-label="Próximo"
      >
        <ChevronRight className="w-4 h-4 text-white" />
      </button>

      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setIndex(i); }}
            className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`}
            aria-label={`Imagem ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}