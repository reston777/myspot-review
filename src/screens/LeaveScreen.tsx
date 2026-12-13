import { useState } from 'react';
import { ArrowLeft, Flag } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, AutosaveIndicator } from '../components/ui';
import type { LeaveExperience } from '../types';

const PAYMENT_OPTIONS: { id: LeaveExperience['paymentRating']; emoji: string; label: string }[] = [
  { id: 'easy', emoji: '✅', label: 'Gampang & Smooth' },
  { id: 'normal', emoji: '🙂', label: 'Normal Aja' },
  { id: 'complicated', emoji: '😤', label: 'Agak Ribet' },
];

const PAYMENT_TAGS = ['Bayar cepet', 'Nunggu bon lama', 'Bon-nya salah', 'Banyak pilihan bayar'];

const VALUE_OPTIONS: { id: LeaveExperience['valueRating']; emoji: string; label: string; color: string }[] = [
  { id: 'worth-it', emoji: '🤩', label: 'Banget worth it!', color: 'text-emerald-600' },
  { id: 'good-value', emoji: '👍', label: 'Lumayan sepadan', color: 'text-sky-600' },
  { id: 'expensive', emoji: '😬', label: 'Agak mahal', color: 'text-orange-600' },
  { id: 'not-worth', emoji: '😔', label: 'Kurang worth it', color: 'text-red-600' },
];

const RETURN_OPTIONS: { id: LeaveExperience['wouldReturn']; emoji: string; label: string; bg: string }[] = [
  { id: 'definitely', emoji: '❤️', label: 'Pasti balik!', bg: 'border-red-200 bg-red-50' },
  { id: 'maybe', emoji: '🙂', label: 'Mungkin', bg: 'border-sky-200 bg-sky-50' },
  { id: 'probably-not', emoji: '👋', label: 'Kayaknya enggak', bg: 'border-gray-200 bg-gray-50' },
];

const OVERALL_SCORES = [
  { score: 1, emoji: '😞', label: 'Buruk' },
  { score: 2, emoji: '😕', label: 'Kurang' },
  { score: 3, emoji: '😊', label: 'Lumayan' },
  { score: 4, emoji: '😄', label: 'Bagus!' },
  { score: 5, emoji: '🤩', label: 'Luar Biasa!' },
];

export function LeaveScreen() {
  const { navigate, updateDraftLeave, finishVisit } = useApp();
  const [paymentRating, setPaymentRating] = useState<LeaveExperience['paymentRating']>();
  const [paymentTags, setPaymentTags] = useState<string[]>([]);
  const [valueRating, setValueRating] = useState<LeaveExperience['valueRating']>();
  const [wouldReturn, setWouldReturn] = useState<LeaveExperience['wouldReturn']>();
  const [overallRating, setOverallRating] = useState<number>();
  const [saved, setSaved] = useState<boolean | null>(null);

  const autosave = (updates: Partial<LeaveExperience>) => {
    updateDraftLeave({ paymentRating, paymentTags, valueRating, wouldReturn, overallRating, ...updates });
    setSaved(true);
    setTimeout(() => setSaved(null), 1500);
  };

  const handlePayment = (r: LeaveExperience['paymentRating']) => {
    setPaymentRating(r);
    autosave({ paymentRating: r });
  };

  const togglePaymentTag = (tag: string) => {
    const next = paymentTags.includes(tag) ? paymentTags.filter(t => t !== tag) : [...paymentTags, tag];
    setPaymentTags(next);
    autosave({ paymentTags: next });
  };

  const handleValue = (r: LeaveExperience['valueRating']) => {
    setValueRating(r);
    autosave({ valueRating: r });
  };

  const handleReturn = (r: LeaveExperience['wouldReturn']) => {
    setWouldReturn(r);
    autosave({ wouldReturn: r });
  };

  const handleOverall = (n: number) => {
    setOverallRating(n);
    autosave({ overallRating: n });
  };

  const handleFinish = () => {
    autosave({ paymentRating, paymentTags, valueRating, wouldReturn, overallRating });
    finishVisit();
  };

  const canFinish = !!overallRating;

  return (
    <div className="min-h-screen bg-bg pb-36">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-5 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('enjoy')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Suasana
        </button>

        <div className="flex gap-1 mb-4">
          {['Pesan', 'Nunggu', 'Makanan', 'Suasana', 'Pulang'].map((s) => (
            <div key={s} className={clsx('h-1 rounded-full flex-1 bg-primary')} />
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Fase 5 · Pulang</p>
            <h2 className="text-xl font-extrabold text-textPrimary">Mau pulang? Kesan terakhir? 👋</h2>
          </div>
          <AutosaveIndicator saved={saved} />
        </div>
      </div>

      <div className="px-5 py-5 space-y-6">
        {/* Payment */}
        <div>
          <h3 className="text-sm font-bold text-textPrimary mb-3">💳 Gimana bayarnya?</h3>
          <div className="grid grid-cols-3 gap-2.5 mb-3">
            {PAYMENT_OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => handlePayment(opt.id)}
                className={clsx(
                  'flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all active:scale-95',
                  paymentRating === opt.id ? 'border-primary bg-primary-soft shadow-sm' : 'border-border bg-surface hover:border-primary/30'
                )}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span className={clsx('text-xs font-semibold text-center leading-tight', paymentRating === opt.id ? 'text-primary' : 'text-textSecondary')}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>

          {paymentRating && (
            <div className="flex flex-wrap gap-2 animate-fade-in">
              {PAYMENT_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => togglePaymentTag(tag)}
                  className={clsx(
                    'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                    paymentTags.includes(tag) ? 'bg-primary text-white border-primary' : 'bg-surface text-textSecondary border-border hover:border-primary/40'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Value */}
        <div>
          <h3 className="text-sm font-bold text-textPrimary mb-3">💰 Harganya worth it ga?</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {VALUE_OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => handleValue(opt.id)}
                className={clsx(
                  'flex items-center gap-2.5 p-3.5 rounded-2xl border-2 transition-all active:scale-[0.98]',
                  valueRating === opt.id ? 'border-primary bg-primary-soft shadow-sm' : 'border-border bg-surface hover:border-primary/30'
                )}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span className={clsx('text-sm font-semibold leading-tight', valueRating === opt.id ? 'text-primary' : 'text-textSecondary')}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Would return */}
        <div>
          <h3 className="text-sm font-bold text-textPrimary mb-3">🔄 Balik lagi ga?</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {RETURN_OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => handleReturn(opt.id)}
                className={clsx(
                  'flex flex-col items-center gap-1.5 p-3.5 rounded-2xl border-2 transition-all active:scale-95',
                  wouldReturn === opt.id ? `${opt.bg} border-opacity-100 shadow-sm` : 'border-border bg-surface hover:border-gray-300'
                )}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span className="text-xs font-semibold text-textPrimary text-center leading-tight">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Overall rating — REQUIRED */}
        <div className="bg-surface rounded-2xl shadow-card border border-border p-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">⭐</span>
            <div>
              <h3 className="text-sm font-bold text-textPrimary">Overall, gimana pengalamannya?</h3>
              <p className="text-xs text-textSecondary">Ini yang kamu tentukan sendiri</p>
            </div>
            <span className="ml-auto text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Wajib</span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {OVERALL_SCORES.map(fs => (
              <button
                key={fs.score}
                onClick={() => handleOverall(fs.score)}
                className={clsx(
                  'flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all active:scale-95',
                  overallRating === fs.score ? 'border-primary bg-primary-soft shadow-md scale-105' : 'border-border hover:border-primary/30'
                )}
              >
                <span className="text-xl">{fs.emoji}</span>
                <span className={clsx('text-xs font-bold', overallRating === fs.score ? 'text-primary' : 'text-textSecondary')}>{fs.score}</span>
              </button>
            ))}
          </div>

          {overallRating && (
            <p className="text-center text-sm font-semibold text-primary mt-3 animate-fade-in">
              {OVERALL_SCORES.find(s => s.score === overallRating)?.emoji} {OVERALL_SCORES.find(s => s.score === overallRating)?.label} — {overallRating}/5
            </p>
          )}
        </div>
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border p-4 pb-safe max-w-lg mx-auto">
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('enjoy')} className="whitespace-nowrap">
            ← Suasana
          </Button>
          <Button
            fullWidth
            onClick={handleFinish}
            disabled={!canFinish}
            className="gap-2"
          >
            <Flag className="w-4 h-4" />
            {canFinish ? 'Selesai Kunjungan! 🏁' : 'Rating overall dulu'}
          </Button>
        </div>
      </div>
    </div>
  );
}
