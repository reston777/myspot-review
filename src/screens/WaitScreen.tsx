import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button } from '../components/ui';
import type { WaitExperience } from '../types';

const DURATIONS: { id: WaitExperience['duration']; label: string; sub: string; emoji: string }[] = [
  { id: 'under-10', label: 'Di bawah 10 menit', sub: 'Cepet banget!', emoji: '⚡' },
  { id: '10-20', label: '10 – 20 menit', sub: 'Wajar', emoji: '🕐' },
  { id: '20-30', label: '20 – 30 menit', sub: 'Agak lama', emoji: '⏳' },
  { id: 'over-30', label: 'Lebih dari 30 menit', sub: 'Sabar ya...', emoji: '😮‍💨' },
];

const FEEDBACK_BY_DURATION: Record<NonNullable<WaitExperience['duration']>, string[]> = {
  'under-10': ['Langsung keluar!', 'Super cepet', 'Lebih cepat dari ekspektasi', 'Dapur sangat responsif'],
  '10-20':    ['Wajar untuk restoran ini', 'Sesuai ekspektasi', 'Lumayan oke', 'Masih nyaman menunggu'],
  '20-30':    ['Agak lama sih', 'Nunggu cukup panjang', 'Masih dalam toleransi', 'Sudah mulai tidak sabar'],
  'over-30':  ['Lama banget!', 'Terlalu lama nunggu', 'Kurang sebanding', 'Hampir mau pergi'],
};

export function WaitScreen() {
  const { navigate, updateDraftWait } = useApp();
  const [duration, setDuration] = useState<WaitExperience['duration']>();
  const [feedback, setFeedback] = useState<string>();

  const handleDuration = (d: WaitExperience['duration']) => {
    setDuration(d);
    updateDraftWait({ duration: d, feedback });
  };

  const handleFeedback = (f: string) => {
    const next = feedback === f ? undefined : f;
    setFeedback(next);
    updateDraftWait({ duration, feedback: next });
  };

  return (
    <div className="min-h-screen bg-bg pb-8">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-5 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('order')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="flex gap-1 mb-4">
          {['Pesan', 'Nunggu', 'Makanan', 'Suasana', 'Pulang'].map((s, i) => (
            <div key={s} className={clsx('h-1 rounded-full flex-1', i <= 1 ? 'bg-primary' : 'bg-gray-200')} />
          ))}
        </div>

        <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Fase 2 · Menunggu</p>
        <h2 className="text-xl font-extrabold text-textPrimary">Berapa lama nunggu makanannya? ⏱️</h2>
        <p className="text-sm text-textSecondary mt-0.5">Estimasi kamu sendiri ya, bukan timer otomatis</p>
      </div>

      <div className="px-5 py-6 space-y-4">
        {/* Duration options */}
        <div className="grid grid-cols-2 gap-3">
          {DURATIONS.map(opt => (
            <button
              key={opt.id}
              onClick={() => handleDuration(opt.id)}
              className={clsx(
                'flex flex-col items-start gap-1 p-4 rounded-2xl border-2 transition-all active:scale-[0.98] text-left',
                duration === opt.id
                  ? 'border-primary bg-primary-soft shadow-md'
                  : 'border-border bg-surface hover:border-primary/30'
              )}
            >
              <span className="text-2xl">{opt.emoji}</span>
              <span className={clsx('text-sm font-semibold leading-tight', duration === opt.id ? 'text-primary' : 'text-textPrimary')}>
                {opt.label}
              </span>
              <span className="text-xs text-textSecondary">{opt.sub}</span>
            </button>
          ))}
        </div>

        {/* Feedback (shown after duration selected, chips sesuai sentimen) */}
        {duration && (
          <div className="animate-fade-in">
            <p className="text-sm font-medium text-textPrimary mb-2">Gimana menurutmu? (opsional)</p>
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_BY_DURATION[duration].map(f => (
                <button
                  key={f}
                  onClick={() => handleFeedback(f)}
                  className={clsx(
                    'px-3.5 py-2 rounded-full text-sm font-medium border transition-all',
                    feedback === f
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface text-textSecondary border-border hover:border-primary/40'
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Info note */}
        <div className="bg-sky/10 border border-sky/20 rounded-xl p-3">
          <p className="text-xs text-sky-700">
            💡 Ini catatan pribadimu — bukan data waktu tunggu yang diukur otomatis.
          </p>
        </div>

        <div className="pb-24" />
      </div>

      {/* Fixed bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border p-4 pb-safe max-w-lg mx-auto">
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('order')} className="whitespace-nowrap">
            ← Kembali
          </Button>
          <Button fullWidth onClick={() => navigate('bite-to-rate')} className="gap-1.5">
            Lanjut: Rate Makanannya! <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
