import React from 'react';
import { testimonialService } from '@/services';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNav from '../../components/admin/AdminNav';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Trash2, BadgeCheck } from 'lucide-react';
import StarRating from '../../components/testimonials/StarRating';

export default function AdminDepoimentos() {
  const queryClient = useQueryClient();

  const { data: testimonials } = useQuery({
    queryKey: ['testimonials-all'],
    queryFn: () => testimonialService.list('-created_date', 100),
    initialData: [],
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => testimonialService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials-all'] });
      queryClient.invalidateQueries({ queryKey: ['testimonials-published'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => testimonialService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials-all'] });
      queryClient.invalidateQueries({ queryKey: ['testimonials-published'] });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-3xl mx-auto px-4 pt-8 pb-16">
        <h1 className="font-heading text-3xl text-primary mb-2">Depoimentos</h1>
        <p className="font-body text-sm text-muted-foreground mb-8">
          Aprove os depoimentos antes de publicá-los no feed público.
        </p>

        {testimonials.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-body text-sm text-muted-foreground">Nenhum depoimento recebido ainda.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {testimonials.map(item => (
              <div
                key={item.id}
                className={`bg-card border rounded-lg p-4 ${item.published ? 'border-primary/40' : 'border-border'}`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading text-base text-foreground">{item.client_name}</h3>
                      {!item.published && (
                        <span className="text-[10px] text-muted-foreground font-body bg-secondary px-2 py-0.5 rounded-full">Pendente</span>
                      )}
                      {item.published && (
                        <span className="text-[10px] text-primary font-body bg-primary/10 px-2 py-0.5 rounded-full">Publicado</span>
                      )}
                    </div>
                    {item.service && <p className="font-body text-xs text-muted-foreground mt-0.5">{item.service}</p>}
                  </div>
                  <StarRating value={item.rating} readOnly size={14} />
                </div>

                <p className="font-body text-sm text-foreground/80 mb-3 whitespace-pre-wrap">{item.text}</p>

                {item.image_urls && item.image_urls.length > 0 && (
                  <div className="flex gap-2 mb-3 flex-wrap">
                    {item.image_urls.map((url, idx) => (
                      <img key={idx} src={url} alt="" className="w-16 h-16 object-cover rounded-md border border-border" />
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant={item.published ? 'outline' : 'default'}
                    onClick={() => updateMutation.mutate({ id: item.id, data: { published: !item.published } })}
                    className="font-body text-xs h-8"
                  >
                    {item.published ? <><EyeOff className="w-3 h-3 mr-1" /> Ocultar</> : <><Eye className="w-3 h-3 mr-1" /> Publicar</>}
                  </Button>
                  <Button
                    size="sm"
                    variant={item.verified ? 'outline' : 'secondary'}
                    onClick={() => updateMutation.mutate({ id: item.id, data: { verified: !item.verified } })}
                    className="font-body text-xs h-8"
                  >
                    <BadgeCheck className="w-3 h-3 mr-1" /> {item.verified ? 'Remover selo' : 'Verificar'}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteMutation.mutate(item.id)}
                    className="font-body text-xs h-8 ml-auto"
                  >
                    <Trash2 className="w-3 h-3 mr-1" /> Excluir
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}