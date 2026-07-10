import React, { useState } from 'react';
import { careContentService } from '@/services';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AdminNav from '../../components/admin/AdminNav';
import ImageUpload from '../../components/admin/ImageUpload';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const sectionLabels = { pre: 'Pré Tatuagem', pos: 'Pós Tatuagem', direitos: 'Direitos de Imagem', informacoes: 'Informações' };
const emptyItem = { title: '', subtitle: '', content: '', section: 'pre', image_url: '', order: 0 };

export default function AdminCuidados() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);

  const { data: items } = useQuery({
    queryKey: ['care-admin'],
    queryFn: () => careContentService.list('order'),
    initialData: [],
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editItem) {
        await careContentService.update(editItem.id, form);
      } else {
        await careContentService.create(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['care-admin'] });
      queryClient.invalidateQueries({ queryKey: ['care-content'] });
      setDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => careContentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['care-admin'] });
      queryClient.invalidateQueries({ queryKey: ['care-content'] });
    },
  });

  const openNew = () => { setEditItem(null); setForm(emptyItem); setDialogOpen(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ title: item.title, subtitle: item.subtitle || '', content: item.content || '', section: item.section, image_url: item.image_url || '', order: item.order || 0 }); setDialogOpen(true); };

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-16">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-heading text-3xl text-primary">Pré e Pós Tatuagem</h1>
          <Button onClick={openNew} className="bg-primary text-white font-body text-xs tracking-wider">
            <Plus className="w-4 h-4 mr-1" /> Novo
          </Button>
        </div>

        {Object.entries(sectionLabels).map(([key, label]) => {
          const sectionItems = items.filter(i => i.section === key);
          if (sectionItems.length === 0) return null;
          return (
            <div key={key} className="mb-8">
              <h2 className="font-heading text-xl text-primary mb-4">{label}</h2>
              <div className="space-y-2">
                {sectionItems.map(item => (
                  <div key={item.id} className="flex items-center justify-between bg-secondary/30 p-3 rounded border border-border">
                    <div>
                      <p className="font-body text-sm text-foreground">{item.title}</p>
                      {item.subtitle && <p className="font-body text-xs text-muted-foreground">{item.subtitle}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="text-muted-foreground hover:text-primary"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => deleteMutation.mutate(item.id)} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {items.length === 0 && <p className="text-muted-foreground font-body text-center py-12">Nenhum conteúdo criado ainda. Clique em "Novo" para começar.</p>}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader><DialogTitle className="font-heading text-primary">{editItem ? 'Editar' : 'Novo'} Conteúdo</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="font-body text-sm">Seção</Label>
                <Select value={form.section} onValueChange={v => setForm(p => ({ ...p, section: v }))}>
                  <SelectTrigger className="bg-secondary border-border text-foreground font-body mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(sectionLabels).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label className="font-body text-sm">Título</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" /></div>
              <div><Label className="font-body text-sm">Subtítulo</Label><Input value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" /></div>
              <div><Label className="font-body text-sm">Conteúdo</Label><Textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" rows={6} /></div>
              <ImageUpload value={form.image_url} onChange={v => setForm(p => ({ ...p, image_url: v }))} />
              <div><Label className="font-body text-sm">Ordem</Label><Input type="number" value={form.order} onChange={e => setForm(p => ({ ...p, order: parseInt(e.target.value) || 0 }))} className="bg-secondary border-border text-foreground font-body mt-1" /></div>
              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full bg-primary text-white font-body tracking-wider">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}