import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button } from '../components/ui';
import type { OrderExperience } from '../types';

const ORDER_OPTIONS: { id: OrderExperience['rating']; emoji: string; label: string; color: string; bg: string }[] = [
  { id: 'easy', emoji: '😊', label: 'Super Gampang!', color: 'text-emerald-600', bg: 'border-emerald-200 bg-emerald-50' },
  { id: 'okay', emoji: '🙂', label: 'Lumayan', color: 'text-sky-600', bg: 'border-sky-200 bg-sky-50' },
  { id: 'difficult', emoji: '😕', label: 'Agak Ribet', color: 'text-orange-600', bg: 'border-orange-200 bg-orange-50' },
];

const ORDER_TAGS = [
  'Menu mudah dipahami', 'Pilihan menu banyak', 'Staf sangat helpful',
  'Pemesanan lewat app', 'Nunggu lama banget', 'Staf kurang responsif',
];

export function OrderScreen() {
  const { navigate, updateDraftOrder } = useApp();
  const [rating, setRating] = useState<OrderExperience['rating']>();
  const [tags, setTags] = useState<string[]>([]);

  const handleRating = (r: OrderExperience['rating']) => {
    setRating(r);
    updateDraftOrder({ rating: r, tags });
  };

  const toggleTag = (tag: string) => {
    const next = tags.includes(tag) ? tags.filter(t => t !== tag) : [...tags, tag];
    setTags(next);
    updateDraftOrder({ rating, tags: next });
  };

  const handleNext = () => {
    if (rating) updateDraftOrder({ rating, tags });
    navigate('wait');
  };

  return (
    <div className="min-h-screen bg-bg pb-8">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-14 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('arrive')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        {/* Journey progress */}
        <div className="flex gap-1 mb-4">
          {['Pesan', 'Nunggu', 'Makanan', 'Suasana', 'Pulang'].map((s, i) => (
            <div key={s} className={clsx('h-1 rounded-full flex-1', i === 0 ? 'bg-primary' : 'bg-gray-200')} />
          ))}
        </div>

        <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Fase 1 · Memesan</p>
        <h2 className="text-xl font-extrabold text-textPrimary">Gimana cara pesannya? 🍽️</h2>
        <p className="text-sm text-textSecondary mt-0.5">Mudah nemuin menu dan pesan?</p>
      </div>

      <div className="px-5 py-6 space-y-5">
        {/* Rating options */}
        <div className="space-y-3">
          {ORDER_OPTIONS.map(opt => (
            <button
              key={opt.id}
              onClick={() => handleRating(opt.id)}
              className={clsx(
                'w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all active:scale-[0.98]',
                rating === opt.id
                  ? `${opt.bg} shadow-md scale-[1.01]`
                  : 'border-border bg-surface hover:border-gray-300'
              )}
            >
              <span className="text-3xl">{opt.emoji}</span>
              <span className={clsx('text-base font-semibold', rating === opt.id ? opt.color : 'text-textPrimary')}>
                {opt.label}
              </span>
              {rating === opt.id && (
                <div className={clsx('ml-auto w-5 h-5 rounded-full flex items-center justify-center', opt.bg)}>
                  <div className="w-2.5 h-2.5 rounded-full bg-current" style={{ color: 'currentColor' }} />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Optional tags (shown after rating selected) */}
        {rating && (
          <div className="animate-fade-in">
            <p className="text-sm font-medium text-textPrimary mb-2">Ada yang mau ditambahkan? (opsional)</p>
            <div className="flex flex-wrap gap-2">
              {ORDER_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={clsx(
                    'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                    tags.includes(tag)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface text-textSecondary border-border hover:border-primary/40'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CTAs */}
        <div className="flex flex-col gap-2 pt-2">
          <Button fullWidth size="lg" onClick={handleNext} className="gap-2">
            {rating ? 'Lanjut: Waktu Tunggu' : 'Skip, lanjut →'}
            <ChevronRight className="w-5 h-5" />
          </Button>
          {rating && (
            <button onClick={() => navigate('wait')} className="text-sm text-textSecondary py-2 text-center">
              Lewati langkah ini
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
