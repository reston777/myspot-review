import { useState } from 'react';
import { ArrowLeft, ChevronRight, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, AutosaveIndicator } from '../components/ui';
import type { EnjoyExperience } from '../types';

const AMBIENCE_TAGS = [
  { id: 'cozy', label: '🛋️ Cozy & Relaxing' },
  { id: 'lively', label: '🎉 Ramai & Seru' },
  { id: 'fresh', label: '🌿 Fresh & Calm' },
  { id: 'crowded', label: '😤 Terlalu Ramai' },
  { id: 'romantic', label: '🕯️ Romantis' },
  { id: 'modern', label: '✨ Modern & Instagramable' },
];

const SERVICE_TAGS = [
  { id: 'friendly', label: '😊 Staf Ramah' },
  { id: 'attentive', label: '👁️ Perhatian' },
  { id: 'fast', label: '⚡ Cepat Tanggap' },
  { id: 'slow', label: '🐌 Kurang Responsif' },
  { id: 'professional', label: '💼 Profesional' },
];

function getRatingLabel(value: number | undefined, type: 'ambience' | 'service'): string | null {
  if (!value) return null;
  if (type === 'ambience') {
    if (value <= 2) return 'Kurang nyaman';
    if (value <= 4) return 'Nyaman banget';
    return 'Betah & super nyaman';
  }
  if (value <= 2) return 'Masih kurang';
  if (value <= 4) return 'Cukup baik';
  return 'Sempurna';
}

function QuickRating({ value, onChange, labelType = 'ambience' }: { value?: number; onChange: (v: number) => void; labelType?: 'ambience' | 'service' }) {
  const label = getRatingLabel(value, labelType);
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            onClick={() => onChange(value === n ? 0 : n)}
            className={clsx(
              'w-8 h-8 rounded-full text-xs font-bold transition-all flex-shrink-0',
              (value ?? 0) >= n ? 'bg-primary text-white' : 'bg-gray-100 text-textSecondary hover:bg-primary/20'
            )}
          >
            {n}
          </button>
        ))}
      </div>
      {label && <span className="text-[10px] text-primary font-semibold">{label}</span>}
    </div>
  );
}

export function EnjoyScreen() {
  const { navigate, updateDraftEnjoy } = useApp();
  const [ambienceTags, setAmbienceTags] = useState<string[]>([]);
  const [comfort, setComfort] = useState<number>();
  const [cleanliness, setCleanliness] = useState<number>();
  const [atmosphere, setAtmosphere] = useState<number>();
  const [serviceTag, setServiceTag] = useState<string>();
  const [serviceQuality, setServiceQuality] = useState<number>();
  const [saved, setSaved] = useState<boolean | null>(null);

  const autosave = (updates: Partial<EnjoyExperience>) => {
    updateDraftEnjoy({ ambienceTags, comfort, cleanliness, atmosphere, serviceTag, serviceQuality, ...updates });
    setSaved(true);
    setTimeout(() => setSaved(null), 1500);
  };

  const toggleAmbienceTag = (id: string) => {
    const next = ambienceTags.includes(id) ? ambienceTags.filter(t => t !== id) : [...ambienceTags, id];
    setAmbienceTags(next);
    autosave({ ambienceTags: next });
  };

  const handleComfort = (v: number) => { setComfort(v || undefined); autosave({ comfort: v || undefined }); };
  const handleCleanliness = (v: number) => { setCleanliness(v || undefined); autosave({ cleanliness: v || undefined }); };
  const handleAtmosphere = (v: number) => { setAtmosphere(v || undefined); autosave({ atmosphere: v || undefined }); };
  const handleServiceTag = (id: string) => {
    const next = serviceTag === id ? undefined : id;
    setServiceTag(next);
    autosave({ serviceTag: next });
  };
  const handleServiceQuality = (v: number) => { setServiceQuality(v || undefined); autosave({ serviceQuality: v || undefined }); };

  return (
    <div className="min-h-screen bg-bg pb-32">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-5 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('bite-to-rate')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Makanan
        </button>

        <div className="flex gap-1 mb-4">
          {['Pesan', 'Nunggu', 'Makanan', 'Suasana', 'Pulang'].map((s, i) => (
            <div key={s} className={clsx('h-1 rounded-full flex-1', i <= 3 ? 'bg-primary' : 'bg-gray-200')} />
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Fase 4 · Menikmati</p>
            <h2 className="text-xl font-extrabold text-textPrimary">Gimana suasananya? 🏛️</h2>
            <p className="text-sm text-textSecondary mt-0.5">Semua opsional, langsung skip juga boleh</p>
          </div>
          <AutosaveIndicator saved={saved} />
        </div>
      </div>

      <div className="px-5 py-5 space-y-6">
        {/* Ambience vibes */}
        <div>
          <h3 className="text-sm font-bold text-textPrimary mb-3">🏠 Vibe tempat ini</h3>
          <div className="flex flex-wrap gap-2">
            {AMBIENCE_TAGS.map(tag => (
              <button
                key={tag.id}
                onClick={() => toggleAmbienceTag(tag.id)}
                className={clsx(
                  'px-3.5 py-2 rounded-full text-sm font-medium border transition-all active:scale-95',
                  ambienceTags.includes(tag.id)
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface text-textSecondary border-border hover:border-primary/40'
                )}
              >
                {tag.label}
                {ambienceTags.includes(tag.id) && <X className="inline w-3.5 h-3.5 ml-1" />}
              </button>
            ))}
          </div>
        </div>

        {/* Ambience ratings */}
        <div className="bg-surface rounded-2xl shadow-card p-4 space-y-4">
          <h3 className="text-sm font-bold text-textPrimary">Nilai detail (opsional)</h3>
          {[
            { label: 'Kenyamanan', value: comfort, onChange: handleComfort },
            { label: 'Kebersihan', value: cleanliness, onChange: handleCleanliness },
            { label: 'Atmosfer', value: atmosphere, onChange: handleAtmosphere },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between gap-3">
              <span className="text-sm text-textSecondary w-24 flex-shrink-0">{item.label}</span>
              <QuickRating value={item.value} onChange={item.onChange} />
            </div>
          ))}
        </div>

        {/* Service */}
        <div>
          <h3 className="text-sm font-bold text-textPrimary mb-3">🫱 Pelayanan staf</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {SERVICE_TAGS.map(tag => (
              <button
                key={tag.id}
                onClick={() => handleServiceTag(tag.id)}
                className={clsx(
                  'px-3.5 py-2 rounded-full text-sm font-medium border transition-all active:scale-95',
                  serviceTag === tag.id
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface text-textSecondary border-border hover:border-primary/40'
                )}
              >
                {tag.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-textSecondary">Kualitas pelayanan</span>
            <QuickRating value={serviceQuality} onChange={handleServiceQuality} labelType="service" />
          </div>
        </div>
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border p-4 pb-safe">
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('bite-to-rate')} className="whitespace-nowrap">
            + Makanan
          </Button>
          <Button fullWidth onClick={() => navigate('leave')} className="gap-1.5">
            Lanjut: Pengalaman Pulang
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
