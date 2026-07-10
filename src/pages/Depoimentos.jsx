import React from 'react';
import { testimonialService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import BackToHome from '../components/BackToHome';
import TestimonialForm from '../components/testimonials/TestimonialForm';
import TestimonialCard from '../components/testimonials/TestimonialCard';
import { MessageSquare } from 'lucide-react';

export default function Depoimentos() {
  const { data: testimonials } = useQuery({
    queryKey: ['testimonials-published'],
    queryFn: () => testimonialService.filter({ published: true }, '-created_date', 50),
    initialData: [],
  });

  return (
    <div className="min-h-screen bg-background pt-20 pb-24 px-4 md:px-6">
      <div className="max-w-2xl mx-auto">
        <BackToHome />

        <div className="text-center mb-10">
          <MessageSquare className="w-8 h-8 text-primary mx-auto mb-3" />
          <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-2">Depoimentos</h1>
          <p className="font-body text-sm text-muted-foreground max-w-md mx-auto">
            Histórias reais de quem confiou na minha arte.
          </p>
        </div>

        <div className="mb-12">
          <h2 className="font-heading text-xl text-primary mb-4">Compartilhe sua experiência</h2>
          <TestimonialForm />
        </div>

        <div>
          <h2 className="font-heading text-xl text-primary mb-4">Depoimentos</h2>
          {testimonials.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-body text-sm text-muted-foreground">Ainda não há depoimentos publicados.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {testimonials.map(item => (
                <TestimonialCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}