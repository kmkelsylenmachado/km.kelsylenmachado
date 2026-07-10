import React, { useState } from 'react';
import { testimonialService } from '@/services';
import { uploadToSupabase } from '@/lib/supabaseUpload';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Send, Volume2, X } from 'lucide-react';
import StarRating from './StarRating';
import MultiImageUpload from './MultiImageUpload';

export default function TestimonialForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    client_name: '',
    rating: 0,
    text: '',
    service: '',
    image_urls: [],
    audio_url: '',
  });
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingAudio(true);
    try {
      const file_url = await uploadToSupabase(file);
      setForm(p => ({ ...p, audio_url: file_url }));
    } catch (err) {
      console.error(err);
    }
    setUploadingAudio(false);
    e.target.value = '';
  };

  const createMutation = useMutation({
    mutationFn: () => testimonialService.create({
      ...form,
      rating: Number(form.rating),
      image_urls: form.image_urls,
      audio_url: form.audio_url || undefined,
      published: false,
      verified: false,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast({ title: 'Depoimento enviado! Será publicado após aprovação.' });
      setForm({ client_name: '', rating: 0, text: '', service: '', image_urls: [], audio_url: '' });
    },
    onError: () => toast({ title: 'Erro ao enviar depoimento', variant: 'destructive' }),
  });

  const canSubmit = form.client_name.trim() && form.rating > 0 && form.text.trim();

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-5">
      <div>
        <Label className="font-body text-sm">Nome *</Label>
        <Input
          value={form.client_name}
          onChange={e => setForm(p => ({ ...p, client_name: e.target.value }))}
          placeholder="Seu nome"
          className="bg-secondary border-border text-foreground font-body mt-1"
        />
      </div>

      <div>
        <Label className="font-body text-sm">Avaliação *</Label>
        <div className="mt-2">
          <StarRating value={form.rating} onChange={v => setForm(p => ({ ...p, rating: v }))} size={28} />
        </div>
      </div>

      <div>
        <Label className="font-body text-sm">Depoimento *</Label>
        <Textarea
          value={form.text}
          onChange={e => setForm(p => ({ ...p, text: e.target.value }))}
          rows={4}
          placeholder="Conte sobre sua experiência..."
          className="bg-secondary border-border text-foreground font-body mt-1"
        />
      </div>

      <div>
        <Label className="font-body text-sm">Serviço realizado (opcional)</Label>
        <Input
          value={form.service}
          onChange={e => setForm(p => ({ ...p, service: e.target.value }))}
          placeholder="Ex: Tatuagem floral no antebraço"
          className="bg-secondary border-border text-foreground font-body mt-1"
        />
      </div>

      <div>
        <Label className="font-body text-sm">Fotos (até 5)</Label>
        <div className="mt-2">
          <MultiImageUpload value={form.image_urls} onChange={urls => setForm(p => ({ ...p, image_urls: urls }))} max={5} />
        </div>
      </div>

      <div>
        <Label className="font-body text-sm">Áudio (opcional)</Label>
        <div className="mt-2">
          {form.audio_url ? (
            <div className="flex items-center gap-3 bg-secondary/50 border border-border rounded-md p-3">
              <audio controls className="w-full h-8" src={form.audio_url} />
              <button
                type="button"
                onClick={() => setForm(p => ({ ...p, audio_url: '' }))}
                className="text-destructive hover:text-destructive/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex items-center gap-2 border border-dashed border-border rounded-md p-3 cursor-pointer hover:border-primary transition-colors">
              {uploadingAudio ? (
                <div className="w-4 h-4 border-2 border-muted border-t-primary rounded-full animate-spin" />
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-body">Anexar áudio (MP3, M4A, OGG, WAV)</span>
                </>
              )}
              <input type="file" accept="audio/mpeg,audio/mp3,audio/m4a,audio/ogg,audio/wav,audio/*" className="hidden" onChange={handleAudioUpload} disabled={uploadingAudio} />
            </label>
          )}
        </div>
      </div>

      <Button
        onClick={() => createMutation.mutate()}
        disabled={!canSubmit || createMutation.isPending}
        className="bg-primary text-white hover:bg-primary/90 font-body tracking-wider w-full"
      >
        <Send className="w-4 h-4 mr-2" />
        {createMutation.isPending ? 'Enviando...' : 'Enviar Depoimento'}
      </Button>
    </div>
  );
}