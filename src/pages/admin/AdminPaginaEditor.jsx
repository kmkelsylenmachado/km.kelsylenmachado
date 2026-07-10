import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { institutionPageService } from '@/services';
import AdminNav from '@/components/admin/AdminNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ImageUpload from '@/components/admin/ImageUpload';
import PaginaBlockEditor from '@/components/paginas/PaginaBlockEditor';
import BlockRenderer from '@/components/paginas/BlockRenderer';
import SectionDivider from '@/components/SectionDivider';
import { Save, ArrowLeft } from 'lucide-react';

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

const emptyForm = {
  title: '',
  subtitle: '',
  short_description: '',
  blocks: [],
  cover_image: '',
  button_text: '',
  button_url: '',
  button_new_tab: true,
  status: 'hidden',
  menu_order: 0,
  slug: '',
};

export default function AdminPaginaEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [form, setForm] = useState(emptyForm);
  const [slugEdited, setSlugEdited] = useState(false);

  const { data: existingPage } = useQuery({
    queryKey: ['pagina-edit', id],
    queryFn: () => institutionPageService.get(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existingPage) {
      setForm({
        title: existingPage.title || '',
        subtitle: existingPage.subtitle || '',
        short_description: existingPage.short_description || '',
        blocks: existingPage.blocks || [],
        cover_image: existingPage.cover_image || '',
        button_text: existingPage.button_text || '',
        button_url: existingPage.button_url || '',
        button_new_tab: existingPage.button_new_tab !== false,
        status: existingPage.status || 'hidden',
        menu_order: existingPage.menu_order || 0,
        slug: existingPage.slug || '',
      });
      setSlugEdited(true);
    }
  }, [existingPage]);

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugEdited && form.title) {
      setForm(f => ({ ...f, slug: slugify(f.title) }));
    }
  }, [form.title, slugEdited]);

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (isEdit) {
        await institutionPageService.update(id, form);
      } else {
        await institutionPageService.create(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paginas-admin'] });
      queryClient.invalidateQueries({ queryKey: ['paginas-published-nav'] });
      navigate('/admin/paginas');
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-16">
        <Link
          to="/admin/paginas"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-xs tracking-widest uppercase font-body mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>

        <h1 className="font-heading text-3xl text-primary mb-8">
          {isEdit ? 'Editar Página' : 'Nova Página'}
        </h1>

        <div className="space-y-6">
          {/* Basic Info */}
          <div>
            <Label className="font-body text-sm">Título *</Label>
            <Input
              value={form.title}
              onChange={e => update('title', e.target.value)}
              className="bg-secondary border-border text-foreground font-body mt-1"
            />
          </div>

          <div>
            <Label className="font-body text-sm">Subtítulo (opcional)</Label>
            <Input
              value={form.subtitle}
              onChange={e => update('subtitle', e.target.value)}
              className="bg-secondary border-border text-foreground font-body mt-1"
            />
          </div>

          <div>
            <Label className="font-body text-sm">Descrição curta</Label>
            <Textarea
              value={form.short_description}
              onChange={e => update('short_description', e.target.value)}
              rows={2}
              className="bg-secondary border-border text-foreground font-body mt-1"
            />
          </div>

          <div>
            <Label className="font-body text-sm">Slug (URL)</Label>
            <Input
              value={form.slug}
              onChange={e => { update('slug', e.target.value); setSlugEdited(true); }}
              placeholder="sobre-mim"
              className="bg-secondary border-border text-foreground font-body mt-1"
            />
            <p className="text-xs text-muted-foreground font-body mt-1">
              URL da página: /pagina/{form.slug || '...'}
            </p>
          </div>

          {/* Cover Image */}
          <div>
            <Label className="font-body text-sm">Imagem de capa (opcional)</Label>
            <div className="mt-2">
              <ImageUpload value={form.cover_image} onChange={v => update('cover_image', v)} />
            </div>
          </div>

          {/* Blocks */}
          <div>
            <Label className="font-body text-sm mb-2 block">Blocos de conteúdo</Label>
            <PaginaBlockEditor
              blocks={form.blocks}
              onChange={blocks => update('blocks', blocks)}
            />
          </div>

          {/* Custom Button */}
          <div className="border-t border-border pt-6">
            <h2 className="font-heading text-lg text-foreground mb-4">Botão personalizado (opcional)</h2>
            <div className="space-y-3">
              <div>
                <Label className="font-body text-sm">Texto do botão</Label>
                <Input
                  value={form.button_text}
                  onChange={e => update('button_text', e.target.value)}
                  placeholder="Ex: Preencher Anamnese"
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div>
                <Label className="font-body text-sm">URL do botão</Label>
                <Input
                  value={form.button_url}
                  onChange={e => update('button_url', e.target.value)}
                  placeholder="https://..."
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={form.button_new_tab}
                  onCheckedChange={v => update('button_new_tab', v)}
                  className="border-primary data-[state=checked]:bg-primary"
                />
                <Label className="font-body text-sm">Abrir em nova aba</Label>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="border-t border-border pt-6">
            <h2 className="font-heading text-lg text-foreground mb-4">Configurações</h2>
            <div className="space-y-3">
              <div>
                <Label className="font-body text-sm">Status</Label>
                <Select value={form.status} onValueChange={v => update('status', v)}>
                  <SelectTrigger className="bg-secondary border-border text-foreground font-body mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Publicada</SelectItem>
                    <SelectItem value="hidden">Oculta (Rascunho)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="font-body text-sm">Ordem no menu</Label>
                <Input
                  type="number"
                  value={form.menu_order}
                  onChange={e => update('menu_order', parseInt(e.target.value) || 0)}
                  className="bg-secondary border-border text-foreground font-body mt-1"
                />
              </div>
            </div>
          </div>

          <Button
            onClick={() => saveMutation.mutate()}
            disabled={!form.title || !form.slug || saveMutation.isPending}
            className="bg-primary text-white hover:bg-primary/90 font-body tracking-wider w-full"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? 'Salvando...' : 'Salvar Página'}
          </Button>
        </div>

        {/* Live Preview */}
        {form.blocks.length > 0 && (
          <div className="mt-12 border-t border-border pt-8">
            <h2 className="font-heading text-lg text-muted-foreground mb-6 text-center">
              Pré-visualização
            </h2>
            <div className="bg-card border border-border rounded-lg p-6">
              {form.subtitle && (
                <p className="font-body text-primary text-sm text-center tracking-wide mb-4">
                  {form.subtitle}
                </p>
              )}
              {form.short_description && (
                <p className="font-body text-muted-foreground text-center mb-6 text-sm">
                  {form.short_description}
                </p>
              )}
              {form.blocks.map(block => (
                <div key={block.id}>
                  <BlockRenderer block={block} />
                  <SectionDivider />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}