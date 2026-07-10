import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import StarRating from './StarRating';

export default function TestimonialCard({ item }) {
  const [expanded, setExpanded] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const date = new Date(item.created_date).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  const isLong = item.text && item.text.length > 200;
  const displayText = expanded || !isLong ? item.text : item.text.substring(0, 200) + '...';

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-card border border-border rounded-lg overflow-hidden"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading text-lg text-foreground">{item.client_name}</h3>
                {item.verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-primary font-body bg-primary/10 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Verificado
                  </span>
                )}
              </div>
              {item.service && (
                <p className="font-body text-xs text-muted-foreground mt-0.5">{item.service}</p>
              )}
            </div>
            <StarRating value={item.rating} readOnly size={16} />
          </div>

          <p className="font-body text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
            {displayText}
          </p>

          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-primary font-body hover:underline flex items-center gap-1"
            >
              {expanded ? <>Ver menos <ChevronUp className="w-3 h-3" /></> : <>Ver mais <ChevronDown className="w-3 h-3" /></>}
            </button>
          )}

          {item.image_urls && item.image_urls.length > 0 && (
            <div className={`grid gap-2 ${item.image_urls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {item.image_urls.map((url, idx) => (
                <button
                  key={idx}
                  onClick={() => setLightbox(url)}
                  className="aspect-square rounded-md overflow-hidden border border-border bg-secondary"
                >
                  <img src={url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </button>
              ))}
            </div>
          )}

          {item.audio_url && (
            <div className="flex items-center gap-3 bg-secondary/50 border border-border rounded-md p-3">
              <Volume2 className="w-4 h-4 text-primary flex-shrink-0" />
              <audio controls className="w-full h-8" src={item.audio_url} preload="metadata" />
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="font-body text-[10px] text-muted-foreground">{date}</span>
          </div>
        </div>
      </motion.div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[100] bg-background/95 flex items-center justify-center p-6"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="" className="max-w-full max-h-full object-contain rounded-lg" />
        </div>
      )}
    </>
  );
}