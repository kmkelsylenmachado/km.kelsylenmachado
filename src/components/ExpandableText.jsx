import React, { useState } from 'react';

export default function ExpandableText({ text, className = '' }) {
  const [expanded, setExpanded] = useState(false);

  if (!text) return null;

  return (
    <div className={className}>
      <p
        style={expanded ? {} : { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        className="font-body text-muted-foreground text-sm whitespace-pre-wrap"
      >
        {text}
      </p>
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-primary text-xs font-body tracking-wide mt-1 hover:underline"
      >
        {expanded ? 'Ler menos' : 'Ler mais'}
      </button>
    </div>
  );
}