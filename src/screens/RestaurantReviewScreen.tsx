import { useState } from 'react';
import { ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, RatingPicker, Card, AutosaveIndicator } from '../components/ui';
import type { RestaurantExperienceRating } from '../types';

export function RestaurantReviewScreen() {
  const { selectedRestaurant: r, navigate, updateDraftExperience, updateDraftNote, currentDraft } = useApp();
  const [experience, setExperience] = useState<RestaurantExperienceRating>({});
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState<boolean | null>(null);

  if (!r) return null;

  const handleUpdate = (updates: Partial<RestaurantExperienceRating>) => {
    const updated = { ...experience, ...updates };
    setExperience(updated);
    updateDraftExperience(updated);
    setSaved(true);
    setTimeout(() => setSaved(null), 1500);
  };

  const handleNoteChange = (v: string) => {
    setNote(v);
    updateDraftNote(v);
  };

  return (
    <div className="min-h-screen bg-bg pb-32">
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-14 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('bite-to-rate')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Bite-to-Rate
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-textPrimary leading-tight">Nilai Pengalamannya</h1>
            <p className="text-sm text-textSecondary mt-0.5 font-medium">{r.name} · Semua opsional</p>
          </div>
          <AutosaveIndicator saved={saved} />
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        {/* Ambience */}
        <Card className="p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-textPrimary">🏛️ Suasana</h3>
            <p className="text-xs text-textSecondary mt-0.5">Kenyamanan, kebersihan, atmosfer</p>
          </div>
          <RatingPicker
            value={experience.ambience}
            onChange={v => handleUpdate({ ambience: v })}
            label="Ambience rating"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {['Nyaman', 'Modern', 'Romantis', 'Ramai', 'Tenang'].map(opt => (
              <button
                key={opt}
                onClick={() => handleUpdate({ ambienceNote: opt })}
                className={clsx(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  experience.ambienceNote === opt
                    ? 'bg-primary text-white border-primary'
                    : 'border-border text-textSecondary hover:border-primary/40'
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </Card>

        {/* Service */}
        <Card className="p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-textPrimary">🫱 Pelayanan</h3>
            <p className="text-xs text-textSecondary mt-0.5">Keramahan staf, kecepatan, pemesanan</p>
          </div>
          <RatingPicker
            value={experience.service}
            onChange={v => handleUpdate({ service: v })}
            label="Service rating"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {['Ramah', 'Cepat', 'Perhatian', 'Lambat', 'Kurang Perhatian'].map(opt => (
              <button
                key={opt}
                onClick={() => handleUpdate({ serviceNote: opt })}
                className={clsx(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  experience.serviceNote === opt
                    ? 'bg-primary text-white border-primary'
                    : 'border-border text-textSecondary hover:border-primary/40'
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </Card>

        {/* Value */}
        <Card className="p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-textPrimary">💰 Harga & Nilai</h3>
            <p className="text-xs text-textSecondary mt-0.5">Rentang harga · Sepadan atau enggak</p>
          </div>
          <RatingPicker
            value={experience.value}
            onChange={v => handleUpdate({ value: v })}
            label="Value rating"
          />
          <div className="flex gap-3 mt-3">
            <button
              onClick={() => handleUpdate({ wouldReturn: true })}
              className={clsx(
                'flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all',
                experience.wouldReturn === true
                  ? 'bg-mint text-white border-mint'
                  : 'border-border text-textSecondary hover:border-mint/50'
              )}
            >
              👍 Mau balik lagi
            </button>
            <button
              onClick={() => handleUpdate({ wouldReturn: false })}
              className={clsx(
                'flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all',
                experience.wouldReturn === false
                  ? 'bg-red-500 text-white border-red-500'
                  : 'border-border text-textSecondary hover:border-red-200'
              )}
            >
              👎 Kayaknya enggak
            </button>
          </div>
        </Card>

        {/* Overall note */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-textPrimary mb-2">📝 Catatan Keseluruhan</h3>
          <textarea
            value={note}
            onChange={e => handleNoteChange(e.target.value)}
            placeholder="Ada yang mau diingat atau dibagiin..."
            rows={4}
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
          />
        </Card>

        {/* Food impressions summary */}
        {currentDraft?.foodImpressions && currentDraft.foodImpressions.length > 0 && (
          <div className="bg-primary-soft rounded-xl p-3">
            <p className="text-xs font-semibold text-primary mb-1">Dari Bite-to-Rate kamu:</p>
            <div className="flex flex-wrap gap-1.5">
              {currentDraft.foodImpressions.map((imp, i) => (
                <span key={i} className="text-xs bg-white px-2.5 py-1 rounded-full text-textPrimary font-medium border border-border">
                  {imp.reaction && ({ amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐' } as Record<string, string>)[imp.reaction]}
                  {imp.score && ` ★${imp.score}`}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border p-4 pb-safe">
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('bite-to-rate')} className="gap-1">
            <RotateCcw className="w-4 h-4" />
            Tambah rating
          </Button>
          <Button fullWidth onClick={() => navigate('review-summary')} className="gap-1.5">
            Ringkasan Review
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
