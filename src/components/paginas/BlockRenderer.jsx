import React from 'react';

export default function BlockRenderer({ block }) {
  if (!block) return null;

  const hasImages = block.image_urls && block.image_urls.length > 0;
  const gridClass = hasImages
    ? block.image_urls.length === 1
      ? 'grid-cols-1'
      : block.image_urls.length === 2
        ? 'grid-cols-2'
        : 'grid-cols-2 md:grid-cols-3'
    : '';

  return (
    <div className="mb-10">
      {block.title && (
        <h3 className="font-heading text-xl text-foreground mb-2">{block.title}</h3>
      )}
      {block.description && (
        <h4 className="font-body text-primary text-sm mb-3 tracking-wide">{block.description}</h4>
      )}
      {block.text && (
        <p className="font-body text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {block.text}
        </p>
      )}
      {hasImages && (
        <div className={`grid gap-3 mt-4 ${gridClass}`}>
          {block.image_urls.map((url, idx) => (
            <img
              key={idx}
              src={url}
              alt={`${block.title || ''} ${idx + 1}`}
              className="w-full rounded-lg border border-border object-cover"
            />
          ))}
        </div>
      )}
    </div>
  );
}