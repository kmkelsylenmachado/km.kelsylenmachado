import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { linkItemService } from '@/services';
import AdminNav from '@/components/admin/AdminNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ImageUpload from '@/components/admin/ImageUpload';
import DynamicIcon, { iconOptions } from '@/components/paginas/DynamicIcon';
import { Plus, Pencil, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react';

const emptyItem = { title: '', description: '', icon: '', image_url: '', url: '', order: 0, visible: true };

export default function AdminContatos() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);

  const { data: items } = useQuery({
    queryKey: ['links-admin'],
    queryFn: () => linkItemService.list('order'),
    initialData: [],
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editItem) {
        await linkItemService.update(editItem.id, form);
      } else {
        await linkItemService.create(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links-admin'] });
      queryClient.invalidateQueries({ queryKey: ['links-visible'] });
      setDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => linkItemService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links-admin'] });
      queryClient.invalidateQueries({ queryKey: ['links-visible'] });
    },
  });

  const toggleVisibleMutation = useMutation({
    mutationFn: ({ id, current }) => linkItemService.update(id, { visible: !current }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links-admin'] });
      queryClient.invalidateQueries({ queryKey: ['links-visible'] });
    },
  });

  const openNew = () => { setEditItem(null); setForm(emptyItem); setDialogOpen(true); };
  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      title: item.title || '',
      description: item.description || '',
      icon: item.icon || '',
      image_url: item.image_url || '',
      url: item.url || '',
      order: item.order || 0,
      visible: item.visible !== false,
    });
    setDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-16">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-heading text-3xl text-primary">Contatos</h1>
          <Button onClick={openNew} className="bg-primary text-white font-body text-xs tracking-wider">
            <Plus className="w-4 h-4 mr-1" /> Novo Contato
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="text-muted-foreground font-body text-center py-12">
            Nenhum contato criado ainda. Clique em "Novo Contato" para começar.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map(item => (
              <div
                key={item.id}
                className="flex items-center gap-3 bg-card border border-border rounded-lg p-4"
              >
                {item.image_url ? (
                  <img src={item.image_url} alt="" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                ) : item.icon ? (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <DynamicIcon name={item.icon} className="w-5 h-5 text-primary" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm text-foreground truncate">{item.title}</p>
                  <p className="font-body text-xs text-muted-foreground truncate">{item.url}</p>
                </div>

                <span
                  className={`text-[10px] font-body px-2 py-0.5 rounded-full ${
                    item.visible ? 'text-primary bg-primary/10' : 'text-muted-foreground bg-secondary'
                  }`}
                >
                  {item.visible ? 'Visível' : 'Oculto'}
                </span>

                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => toggleVisibleMutation.mutate({ id: item.id, current: item.visible })}
                    className="p-2 text-muted-foreground hover:text-primary"
                  >
                    {item.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => openEdit(item)} className="p-2 text-muted-foreground hover:text-primary">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(item.id)}
                    className="p-2 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading text-primary">
                {editItem ? 'Editar' : 'Novo'} Contato
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="font-body text-sm">Título *</Label>
                <Input
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div>
                <Label className="font-body text-sm">Descrição (opcional)</Label>
                <Input
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div>
                <Label className="font-body text-sm">Ícone (opcional)</Label>
                <Select value={form.icon || ''} onValueChange={v => setForm(p => ({ ...p, icon: v }))}>
                  <SelectTrigger className="bg-secondary border-border text-foreground font-body mt-1">
                    <SelectValue placeholder="Nenhum" />
                  </SelectTrigger>
                  <SelectContent>
                    {iconOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value || 'none'}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="font-body text-sm">Imagem (opcional)</Label>
                <div className="mt-2">
                  <ImageUpload
                    value={form.image_url}
                    onChange={v => setForm(p => ({ ...p, image_url: v }))}
                    className="!h-32"
                  />
                </div>
              </div>
              <div>
                <Label className="font-body text-sm">URL *</Label>
                <Input
                  value={form.url}
                  onChange={e => setForm(p => ({ ...p, url: e.target.value }))}
                  placeholder="https://..."
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div>
                <Label className="font-body text-sm">Ordem</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={e => setForm(p => ({ ...p, order: parseInt(e.target.value) || 0 }))}
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={form.visible}
                  onCheckedChange={v => setForm(p => ({ ...p, visible: v }))}
                  className="border-primary data-[state=checked]:bg-primary"
                />
                <Label className="font-body text-sm">Visível na página de Contatos</Label>
              </div>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={!form.title || !form.url || saveMutation.isPending}
                className="w-full bg-primary text-white font-body tracking-wider"
              >
                Salvar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}