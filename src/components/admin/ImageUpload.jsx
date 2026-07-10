import React, { useState, useRef } from 'react';
import { uploadToSupabase } from '@/lib/supabaseUpload';
import { Upload, X, Loader2, AlertCircle } from 'lucide-react';
import { compressImage } from '@/lib/compressImage';

export default function ImageUpload({ value, onChange, className = "" }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImage(file);
      const file_url = await uploadToSupabase(compressed);
      onChange(file_url);
    } catch (err) {
      setError('Falha no upload. Tente novamente.');
      console.error(err);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className={className}>
      {value ? (
        <div className="relative group">
          <img src={value} alt="" className="w-full h-40 object-cover rounded" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 bg-black/60 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="w-full h-40 border border-dashed border-border rounded flex flex-col items-center justify-center gap-2 hover:border-primary transition-colors"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
          ) : (
            <>
              <Upload className="w-5 h-5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-body">Upload</span>
            </>
          )}
        </button>
      )}
      {error && (
        <p className="text-destructive text-xs font-body mt-1 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
    </div>
  );
}