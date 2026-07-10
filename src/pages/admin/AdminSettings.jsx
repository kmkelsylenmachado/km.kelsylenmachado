import React, { useState, useEffect } from 'react';
import { siteSettingsService, authService } from '@/services';
import { appConfig } from '@/config/appConfig';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import AdminNav from '../../components/admin/AdminNav';
import ImageUpload from '../../components/admin/ImageUpload';
import { Save, Trash2 } from 'lucide-react';
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent,
  AlertDialogHeader, AlertDialogTitle, AlertDialogDescription,
  AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from '@/components/ui/alert-dialog';

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    artist_name: '', bio: '', profile_photo: '', instagram_url: '', whatsapp_number: appConfig.whatsappNumber,
  });
  const [existingId, setExistingId] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleDeleteAccount = async () => {
    await authService.logout('/');
  };

  const { data: settingsList } = useQuery({
    queryKey: ['settings'],
    queryFn: () => siteSettingsService.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settingsList.length > 0) {
      const s = settingsList[0];
      setExistingId(s.id);
      setForm({
        artist_name: s.artist_name || '',
        bio: s.bio || '',
        profile_photo: s.profile_photo || '',
        instagram_url: s.instagram_url || '',
        whatsapp_number: s.whatsapp_number || appConfig.whatsappNumber,
      });
    }
  }, [settingsList]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (existingId) {
        await siteSettingsService.update(existingId, form);
      } else {
        await siteSettingsService.create(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-16">
        <h1 className="font-heading text-3xl text-primary mb-8">Configurações do Site</h1>

        <div className="space-y-6">
          <div>
            <Label className="font-body text-sm">Foto de Perfil</Label>
            <ImageUpload value={form.profile_photo} onChange={v => setForm(p => ({ ...p, profile_photo: v }))} className="mt-2" />
          </div>

          <div>
            <Label className="font-body text-sm">Nome da Artista</Label>
            <Input value={form.artist_name} onChange={e => setForm(p => ({ ...p, artist_name: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" />
          </div>

          <div>
            <Label className="font-body text-sm">Biografia / Apresentação</Label>
            <Textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} rows={5} className="bg-secondary border-border text-foreground font-body mt-1" />
          </div>

          <div>
            <Label className="font-body text-sm">Instagram URL</Label>
            <Input value={form.instagram_url} onChange={e => setForm(p => ({ ...p, instagram_url: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" />
          </div>

          <div>
            <Label className="font-body text-sm">WhatsApp (com código do país)</Label>
            <Input value={form.whatsapp_number} onChange={e => setForm(p => ({ ...p, whatsapp_number: e.target.value }))} className="bg-secondary border-border text-foreground font-body mt-1" />
          </div>

          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="bg-primary text-white hover:bg-primary/90 font-body tracking-wider">
            <Save className="w-4 h-4 mr-2" /> Salvar
          </Button>
        </div>

        <div className="pt-8 mt-8 border-t border-border">
          <h2 className="font-heading text-xl text-destructive mb-2">Excluir Conta</h2>
          <p className="font-body text-sm text-muted-foreground mb-4">
            Esta ação irá encerrar sua sessão permanentemente. Esta operação não pode ser desfeita.
          </p>
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="font-body tracking-wider">
                <Trash2 className="w-4 h-4 mr-2" /> Excluir Conta
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-border text-foreground">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-heading text-primary">Confirmar Exclusão</AlertDialogTitle>
                <AlertDialogDescription className="font-body text-muted-foreground">
                  Tem certeza? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-body">Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  className="bg-destructive text-destructive-foreground font-body hover:bg-destructive/90"
                >
                  Confirmar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}