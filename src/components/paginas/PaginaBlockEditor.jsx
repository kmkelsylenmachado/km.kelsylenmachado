import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import MultiImageUpload from '@/components/testimonials/MultiImageUpload';
import { Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react';

const newBlock = () => ({
  id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
  title: '',
  description: '',
  text: '',
  image_urls: [],
});

export default function PaginaBlockEditor({ blocks = [], onChange }) {
  const addBlock = () => onChange([...blocks, newBlock()]);

  const updateBlock = (id, field, value) =>
    onChange(blocks.map(b => (b.id === id ? { ...b, [field]: value } : b)));

  const removeBlock = (id) => onChange(blocks.filter(b => b.id !== id));

  const moveBlock = (index, dir) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[newIndex]] = [next[newIndex], next[index]];
    onChange(next);
  };

  return (
    <div>
      {blocks.map((block, index) => (
        <div key={block.id} className="border border-border rounded-lg p-4 mb-4 bg-secondary/20">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-body text-muted-foreground tracking-widest uppercase">
              Bloco {index + 1}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveBlock(index, -1)}
                disabled={index === 0}
                className="p-1 text-muted-foreground hover:text-primary disabled:opacity-30"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => moveBlock(index, 1)}
                disabled={index === blocks.length - 1}
                className="p-1 text-muted-foreground hover:text-primary disabled:opacity-30"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => removeBlock(block.id)}
                className="p-1 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label className="font-body text-sm">Título do bloco</Label>
              <Input
                value={block.title}
                onChange={e => updateBlock(block.id, 'title', e.target.value)}
                className="bg-secondary border-border text-foreground font-body mt-1"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Descrição (subtítulo)</Label>
              <Input
                value={block.description}
                onChange={e => updateBlock(block.id, 'description', e.target.value)}
                className="bg-secondary border-border text-foreground font-body mt-1"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Texto</Label>
              <Textarea
                value={block.text}
                onChange={e => updateBlock(block.id, 'text', e.target.value)}
                rows={4}
                className="bg-secondary border-border text-foreground font-body mt-1"
              />
            </div>
            <div>
              <Label className="font-body text-sm">Imagens (até 5)</Label>
              <div className="mt-2">
                <MultiImageUpload
                  value={block.image_urls || []}
                  onChange={urls => updateBlock(block.id, 'image_urls', urls)}
                  max={5}
                />
              </div>
            </div>
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={addBlock}
        className="border-dashed border-primary text-primary hover:bg-primary hover:text-white font-body text-xs tracking-wider w-full"
      >
        <Plus className="w-4 h-4 mr-2" /> Adicionar Bloco
      </Button>
    </div>
  );
}