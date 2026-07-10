import React, { useState } from 'react';
import { productService } from '@/services';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AdminNav from '../../components/admin/AdminNav';
import MultiImageUpload from '../../components/testimonials/MultiImageUpload';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const parsePrice = (val) => {
  if (!val || String(val).trim() === '') return 0;
  const cleaned = String(val).replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '');
  return parseFloat(cleaned) || 0;
};

const formatPriceForEdit = (price) => {
  if (!price || price === 0) return '';
  return price.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const emptyItem = { title: '', description: '', price: '', category: '', image_urls: [], available: true, status: 'disponivel', order: 0 };

export default function AdminLoja() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);

  const { data: items } = useQuery({
    queryKey: ['shop-admin'],
    queryFn: () => productService.list('order'),
    initialData: [],
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { ...form, price: parsePrice(form.price), image_url: form.image_urls[0] || '' };
      if (editItem) {
        await productService.update(editItem.id, payload);
      } else {
        await productService.create(payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shop-admin'] });
      queryClient.invalidateQueries({ queryKey: ['shop-featured'] });
      queryClient.invalidateQueries({ queryKey: ['shop-all'] });
      setDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => productService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shop-admin'] });
      queryClient.invalidateQueries({ queryKey: ['shop-featured'] });
      queryClient.invalidateQueries({ queryKey: ['shop-all'] });
    },
  });

  const openNew = () => { setEditItem(null); setForm(emptyItem); setDialogOpen(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ title: item.title, description: item.description || '', price: item.price ? formatPriceForEdit(item.price) : '', category: item.category || '', image_urls: (item.image_urls && item.image_urls.length > 0) ? item.image_urls : (item.image_url ? [item.image_url] : []), available: item.available !== false, status: item.status || (item.available === false ? 'indisponivel' : 'disponivel'), order: item.order || 0 }); setDialogOpen(true); };

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-16">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-heading text-3xl text-primary">Ateliê – Peças Disponíveis</h1>
          <Button onClick={openNew} className="bg-primary text-white font-body text-xs tracking-wider">
            <Plus className="w-4 h-4 mr-1" /> Novo
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => (
            <div key={item.id} className="group relative">
              <div className="aspect-square bg-secondary overflow-hidden">
                {item.image_url && <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />}
              </div>
              <div className="mt-2">
                <p className="font-body text-xs text-foreground truncate">{item.title}</p>
                {item.price > 0 && <p className="text-primary text-xs font-body font-semibold">R$ {item.price.toFixed(2).replace('.', ',')}</p>}
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(item)} className="bg-black/70 p-1.5 rounded"><Pencil className="w-3 h-3 text-white" /></button>
                <button onClick={() => deleteMutation.mutate(item.id)} className="bg-black/70 p-1.5 rounded"><Trash2 className="w-3 h-3 text-red-400" /></button>
              </div>
            </div>
          ))}
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader><DialogTitle className="font-heading text-primary">{editItem ? 'Editar' : 'Novo'} Produto</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Label className="font-body text-sm">Imagens (até 5)</Label>
              <MultiImageUpload value={form.image_urls} onChange={urls => setForm(p => ({ ...p, image_urls: urls }))} max={5} />
              <div><Label className="font-body text-sm">Título</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" /></div>
              <div><Label className="font-body text-sm">Descrição</Label><Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" rows={3} /></div>
              <div><Label className="font-body text-sm">Valor (R$)</Label><Input type="text" inputMode="decimal" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} placeholder="Ex: 250,00" className="bg-secondary border-border text-foreground font-body mt-1" /></div>
              <div><Label className="font-body text-sm">Categoria</Label><Input value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" /></div>
              <div>
                <Label className="font-body text-sm">Disponibilidade</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v, available: v === 'disponivel' }))}>
                  <SelectTrigger className="bg-secondary border-border text-foreground font-body mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disponivel">Disponível</SelectItem>
                    <SelectItem value="indisponivel">Indisponível</SelectItem>
                    <SelectItem value="sob_encomenda">Sob encomenda</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full bg-primary text-white font-body tracking-wider">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}