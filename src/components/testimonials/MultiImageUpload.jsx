import React, { useState } from 'react';
import { uploadToSupabase } from '@/lib/supabaseUpload';
import { ImagePlus, X, AlertCircle } from 'lucide-react';
import { compressImage } from '@/lib/compressImage';

export default function MultiImageUpload({ value = [], onChange, max = 5 }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    const remaining = max - value.length;
    const toUpload = files.slice(0, remaining);
    if (toUpload.length === 0) return;

    setUploading(true);
    setError('');
    try {
      const urls = [];
      for (const file of toUpload) {
        const compressed = await compressImage(file);
        const file_url = await uploadToSupabase(compressed);
        urls.push(file_url);
      }
      onChange([...value, ...urls]);
    } catch (err) {
      setError('Falha no upload de uma ou mais imagens. Tente novamente.');
      console.error(err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (idx) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {value.map((url, idx) => (
          <div key={idx} className="relative aspect-square rounded-md overflow-hidden border border-border bg-secondary">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-1 right-1 bg-background/80 rounded-full p-1 text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        {value.length < max && (
          <label className="aspect-square rounded-md border border-dashed border-border bg-secondary/50 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-primary hover:bg-secondary transition-colors">
            {uploading ? (
              <div className="w-5 h-5 border-2 border-muted border-t-primary rounded-full animate-spin" />
            ) : (
              <>
                <ImagePlus className="w-5 h-5 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground font-body">{value.length}/{max}</span>
              </>
            )}
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        )}
      </div>
      {error && (
        <p className="text-destructive text-xs font-body mt-2 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  );
}