import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { institutionPageService } from '@/services';
import AdminNav from '@/components/admin/AdminNav';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, Eye, EyeOff, ExternalLink } from 'lucide-react';

export default function AdminPaginas() {
  const queryClient = useQueryClient();

  const { data: pages } = useQuery({
    queryKey: ['paginas-admin'],
    queryFn: () => institutionPageService.list('menu_order'),
    initialData: [],
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, current }) =>
      institutionPageService.update(id, {
        status: current === 'published' ? 'hidden' : 'published',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paginas-admin'] });
      queryClient.invalidateQueries({ queryKey: ['paginas-published-nav'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => institutionPageService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paginas-admin'] });
      queryClient.invalidateQueries({ queryKey: ['paginas-published-nav'] });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-16">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-heading text-3xl text-primary">Páginas</h1>
          <Link to="/admin/paginas/nova">
            <Button className="bg-primary text-white font-body text-xs tracking-wider">
              <Plus className="w-4 h-4 mr-1" /> Nova Página
            </Button>
          </Link>
        </div>

        {pages.length === 0 ? (
          <p className="text-muted-foreground font-body text-center py-12">
            Nenhuma página criada ainda. Clique em "Nova Página" para começar.
          </p>
        ) : (
          <div className="space-y-3">
            {pages.map(page => (
              <div
                key={page.id}
                className="flex items-center gap-4 bg-card border border-border rounded-lg p-4"
              >
                <div className="w-16 h-16 bg-secondary rounded overflow-hidden flex-shrink-0">
                  {page.cover_image ? (
                    <img src={page.cover_image} alt="" className="w-full h-full object-cover" />
                  ) : null}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-body text-sm text-foreground truncate">{page.title}</p>
                    <span
                      className={`text-[10px] font-body px-2 py-0.5 rounded-full ${
                        page.status === 'published'
                          ? 'text-primary bg-primary/10'
                          : 'text-muted-foreground bg-secondary'
                      }`}
                    >
                      {page.status === 'published' ? 'Publicada' : 'Oculta'}
                    </span>
                  </div>
                  <p className="font-body text-xs text-muted-foreground truncate">
                    /pagina/{page.slug} · Ordem: {page.menu_order}
                  </p>
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  <Link to={`/pagina/${page.slug}`} title="Visualizar">
                    <button className="p-2 text-muted-foreground hover:text-primary">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </Link>
                  <button
                    onClick={() => toggleStatusMutation.mutate({ id: page.id, current: page.status })}
                    title={page.status === 'published' ? 'Ocultar' : 'Publicar'}
                    className="p-2 text-muted-foreground hover:text-primary"
                  >
                    {page.status === 'published' ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <Link to={`/admin/paginas/${page.id}`} title="Editar">
                    <button className="p-2 text-muted-foreground hover:text-primary">
                      <Pencil className="w-4 h-4" />
                    </button>
                  </Link>
                  <button
                    onClick={() => deleteMutation.mutate(page.id)}
                    title="Excluir"
                    className="p-2 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}