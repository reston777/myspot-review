import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button } from '../components/ui';
import type { OrderExperience } from '../types';

type FindEase = NonNullable<OrderExperience['findEase']>;
type OrderRating = NonNullable<OrderExperience['rating']>;

const FIND_OPTIONS: { id: FindEase; emoji: string; label: string; color: string; activeBg: string }[] = [
  { id: 'easy', emoji: '😊', label: 'Sangat Gampang', color: 'text-emerald-600', activeBg: 'border-emerald-200 bg-emerald-50' },
  { id: 'okay', emoji: '🤔', label: 'Lumayan',         color: 'text-sky-600',     activeBg: 'border-sky-200 bg-sky-50'         },
  { id: 'hard', emoji: '😕', label: 'Agak Susah',      color: 'text-orange-600',  activeBg: 'border-orange-200 bg-orange-50'   },
];

const ORDER_OPTIONS: { id: OrderRating; emoji: string; label: string; color: string; bg: string }[] = [
  { id: 'easy',      emoji: '😊', label: 'Super Gampang!', color: 'text-emerald-600', bg: 'border-emerald-200 bg-emerald-50' },
  { id: 'okay',      emoji: '🙂', label: 'Lumayan',        color: 'text-sky-600',     bg: 'border-sky-200 bg-sky-50'         },
  { id: 'difficult', emoji: '😕', label: 'Agak Ribet',     color: 'text-orange-600',  bg: 'border-orange-200 bg-orange-50'   },
  { id: 'hard',      emoji: '😤', label: 'Ribet Banget',   color: 'text-red-600',     bg: 'border-red-200 bg-red-50'         },
];

const ORDER_TAGS_BY_RATING: Record<OrderRating, string[]> = {
  easy: ['Menu jelas & mudah dipahami', 'Pilihan menu banyak', 'Staf sangat helpful', 'Bisa pesan sendiri', 'Pemesanan via app', 'Antrian tertib'],
  okay: ['Menu cukup jelas', 'Staf cukup responsif', 'Proses pesan normal', 'Nunggu sebentar'],
  difficult: ['Menu sedikit membingungkan', 'Staf kurang responsif', 'Nunggu cukup lama', 'Harus bertanya dulu'],
  hard: ['Menu sangat membingungkan', 'Staf tidak responsif', 'Antrian panjang banget', 'Harus bolak-balik tanya', 'Proses pesan terlalu lama'],
};

export function OrderScreen() {
  const { navigate, updateDraftOrder } = useApp();

  const [findEase, setFindEase] = useState<FindEase | undefined>();
  const [findNote, setFindNote] = useState('');
  const [rating, setRating] = useState<OrderRating | undefined>();
  const [tags, setTags] = useState<string[]>([]);

  const activeTags = rating ? ORDER_TAGS_BY_RATING[rating] : [];

  const handleFindEase = (fe: FindEase) => {
    setFindEase(fe);
    updateDraftOrder({ findEase: fe, findNote, rating, tags });
  };

  const handleFindNote = (v: string) => {
    setFindNote(v);
    updateDraftOrder({ findEase, findNote: v, rating, tags });
  };

  const handleRating = (r: OrderRating) => {
    setRating(r);
    setTags([]);
    updateDraftOrder({ findEase, findNote, rating: r, tags: [] });
  };

  const toggleTag = (tag: string) => {
    const next = tags.includes(tag) ? tags.filter(t => t !== tag) : [...tags, tag];
    setTags(next);
    updateDraftOrder({ findEase, findNote, rating, tags: next });
  };

  return (
    <div className="min-h-screen bg-bg pb-8">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-14 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('arrive')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="flex gap-1 mb-4">
          {['Pesan', 'Nunggu', 'Makanan', 'Suasana', 'Pulang'].map((s, i) => (
            <div key={s} className={clsx('h-1 rounded-full flex-1', i === 0 ? 'bg-primary' : 'bg-gray-200')} />
          ))}
        </div>

        <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Fase 1 · Memesan</p>
        <h2 className="text-xl font-extrabold text-textPrimary">Mulai dari awal dulu ya 🗺️</h2>
        <p className="text-sm text-textSecondary mt-0.5">Dua pertanyaan singkat sebelum kita review makanannya</p>
      </div>

      <div className="px-5 py-6 space-y-6">

        {/* ── BAGIAN 1: Menemukan Restoran ── */}
        <div>
          <div className="mb-3">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Pertanyaan 1</p>
            <h3 className="text-base font-bold text-textPrimary">Gampang nggak nemuin restorannya? 🗺️</h3>
            <p className="text-xs text-textSecondary mt-0.5">Coba ingat saat kamu pertama kali mencarinya</p>
          </div>

          <div className="flex gap-2">
            {FIND_OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => handleFindEase(opt.id)}
                className={clsx(
                  'flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl border-2 transition-all active:scale-[0.97] text-center',
                  findEase === opt.id
                    ? `${opt.activeBg} shadow-sm scale-[1.02]`
                    : 'border-border bg-surface hover:border-gray-300'
                )}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span className={clsx('text-xs font-semibold leading-tight', findEase === opt.id ? opt.color : 'text-textSecondary')}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>

          {findEase && (
            <div className="mt-3 animate-fade-in">
              <textarea
                value={findNote}
                onChange={e => handleFindNote(e.target.value)}
                placeholder="Cerita sedikit — dari mana kamu tahu restoran ini? (opsional)"
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
              />
            </div>
          )}
        </div>

        <div className="h-px bg-border/60" />

        {/* ── BAGIAN 2: Cara Pesan ── */}
        <div>
          <div className="mb-3">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Pertanyaan 2</p>
            <h3 className="text-base font-bold text-textPrimary">Gimana cara pesannya? 🍽️</h3>
            <p className="text-xs text-textSecondary mt-0.5">Mudah nemuin menu dan pesan?</p>
          </div>

          <div className="space-y-2.5">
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
                    <div className="w-2.5 h-2.5 rounded-full bg-current" />
                  </div>
                )}
              </button>
            ))}
          </div>

          {rating && (
            <div className="mt-4 animate-fade-in">
              <p className="text-sm font-medium text-textPrimary mb-2">Ada yang mau ditambahkan? (opsional)</p>
              <div className="flex flex-wrap gap-2">
                {activeTags.map(tag => (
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
        </div>

        {/* CTAs */}
        <div className="flex flex-col gap-2 pt-2">
          <Button fullWidth size="lg" onClick={() => navigate('wait')} className="gap-2">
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
