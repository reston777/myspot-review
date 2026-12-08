import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, AlertCircle, Edit3 } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, Card, VerifiedBadge, RatingStars } from '../components/ui';

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐'
};
const REACTION_LABELS: Record<string, string> = {
  amazing: 'Luar Biasa!', yummy: 'Enak Banget', good: 'Lumayan', okay: 'Biasa Aja'
};
const TASTE_TAG_LABELS: Record<string, string> = {
  rich: 'Kaya Rasa', crispy: 'Renyah', creamy: 'Creamy', fresh: 'Segar',
  savory: 'Gurih', balanced: 'Seimbang', 'too-sweet': 'Terlalu Manis', 'too-salty': 'Terlalu Asin'
};

export function ReviewSummaryScreen() {
  const { selectedRestaurant: r, currentDraft, visitSession, navigate, saveDraftToJournal, publishReview } = useApp();
  const [visibility, setVisibility] = useState<'private' | 'public'>(
    visitSession?.status === 'verified' ? 'public' : 'private'
  );
  const [publishing, setPublishing] = useState(false);

  if (!r || !currentDraft) return null;

  const isVerified = visitSession?.status === 'verified';
  const canPublish = isVerified && visibility === 'public';

  const imp = currentDraft.foodImpressions?.[0];
  const exp = currentDraft.experience ?? {};

  const overallRating = [imp?.score, exp.ambience, exp.service, exp.value]
    .filter(Boolean)
    .reduce((sum, v, _, arr) => sum! + (v! / arr.length), 0);

  const handlePublish = () => {
    setPublishing(true);
    setTimeout(() => {
      publishReview();
    }, 800);
  };

  const handleSavePrivate = () => {
    saveDraftToJournal();
    navigate('journal');
  };

  return (
    <div className="min-h-screen bg-bg pb-36">
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-14 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('restaurant-review')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <h1 className="text-xl font-extrabold text-textPrimary leading-tight">Ringkasan Review</h1>
        <p className="text-sm text-textSecondary mt-0.5 font-medium">Cek dulu sebelum disimpan atau dipublish</p>
      </div>

      <div className="px-5 py-5 space-y-4">
        {/* Restaurant + badge */}
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <img src={r.image} alt={r.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
            <div className="flex-1">
              <h2 className="font-bold text-textPrimary">{r.name}</h2>
              <p className="text-xs text-textSecondary">{r.cuisine} · {r.address.split(',')[0]}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <VerifiedBadge status={visitSession?.status ?? 'personal'} />
                {overallRating && overallRating > 0 && (
                  <RatingStars rating={Math.round(overallRating)} size="sm" />
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Food impressions */}
        {currentDraft.foodImpressions && currentDraft.foodImpressions.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-textPrimary">🍴 Kesan Makanan</h3>
              <button onClick={() => navigate('bite-to-rate')} className="flex items-center gap-1 text-xs text-primary">
                <Edit3 className="w-3 h-3" /> Ubah
              </button>
            </div>
            {currentDraft.foodImpressions.map((imp, i) => (
              <div key={i} className="space-y-2">
                {imp.reaction && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{REACTIONS[imp.reaction]}</span>
                    <span className="text-sm font-medium">{REACTION_LABELS[imp.reaction]}</span>
                  </div>
                )}
                {imp.score && (
                  <div className="flex items-center gap-2">
                    <RatingStars rating={imp.score} size="md" />
                    <span className="text-sm font-semibold">{imp.score}/5</span>
                  </div>
                )}
                {imp.tasteTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {imp.tasteTags.map(tag => (
                      <span key={tag} className="text-xs bg-primary-soft text-primary px-2.5 py-1 rounded-full font-medium capitalize">
                        {TASTE_TAG_LABELS[tag] ?? tag.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                )}
                {imp.note && (
                  <p className="text-sm text-textSecondary italic">"{imp.note}"</p>
                )}
                {imp.photoUrl && (
                  <img src={imp.photoUrl} alt="Food" className="w-full h-32 object-cover rounded-xl mt-2" />
                )}
              </div>
            ))}
          </Card>
        )}

        {/* Experience ratings */}
        {(exp.ambience || exp.service || exp.value) && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-textPrimary">⭐ Pengalaman</h3>
              <button onClick={() => navigate('restaurant-review')} className="flex items-center gap-1 text-xs text-primary">
                <Edit3 className="w-3 h-3" /> Ubah
              </button>
            </div>
            <div className="space-y-2">
              {exp.ambience && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-textSecondary">Suasana</span>
                  <div className="flex items-center gap-1">
                    <RatingStars rating={exp.ambience} size="sm" />
                    <span className="text-xs font-semibold">{exp.ambience}</span>
                  </div>
                </div>
              )}
              {exp.service && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-textSecondary">Pelayanan</span>
                  <div className="flex items-center gap-1">
                    <RatingStars rating={exp.service} size="sm" />
                    <span className="text-xs font-semibold">{exp.service}</span>
                  </div>
                </div>
              )}
              {exp.value && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-textSecondary">Harga</span>
                  <div className="flex items-center gap-1">
                    <RatingStars rating={exp.value} size="sm" />
                    <span className="text-xs font-semibold">{exp.value}</span>
                  </div>
                </div>
              )}
              {exp.wouldReturn !== undefined && (
                <div className="flex items-center justify-between pt-1 border-t border-border">
                  <span className="text-sm text-textSecondary">Mau balik?</span>
                  <span className={clsx('text-sm font-semibold', exp.wouldReturn ? 'text-mint' : 'text-red-500')}>
                    {exp.wouldReturn ? '👍 Mau!' : '👎 Kayaknya enggak'}
                  </span>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Overall note */}
        {currentDraft.overallNote && (
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-textPrimary mb-2">📝 Catatan</h3>
            <p className="text-sm text-textSecondary">{currentDraft.overallNote}</p>
          </Card>
        )}

        {/* Visibility selector */}
        <div>
          <h3 className="text-sm font-semibold text-textPrimary mb-2">Siapa yang bisa lihat ini?</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setVisibility('private')}
              className={clsx(
                'flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all',
                visibility === 'private' ? 'border-sky bg-sky/5' : 'border-border hover:border-sky/50'
              )}
            >
              <EyeOff className={clsx('w-5 h-5', visibility === 'private' ? 'text-sky-600' : 'text-textSecondary')} />
              <span className={clsx('text-sm font-semibold', visibility === 'private' ? 'text-sky-700' : 'text-textSecondary')}>
                Jurnalku
              </span>
              <span className="text-xs text-textSecondary text-center">Privat · Hanya kamu yang lihat</span>
            </button>
            <button
              onClick={() => isVerified && setVisibility('public')}
              className={clsx(
                'flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all relative',
                !isVerified && 'opacity-60 cursor-not-allowed',
                visibility === 'public' ? 'border-primary bg-primary-soft' : 'border-border hover:border-primary/50'
              )}
            >
              <Eye className={clsx('w-5 h-5', visibility === 'public' ? 'text-primary' : 'text-textSecondary')} />
              <span className={clsx('text-sm font-semibold', visibility === 'public' ? 'text-primary' : 'text-textSecondary')}>
                Review Publik
              </span>
              <span className="text-xs text-textSecondary text-center">Bantu teman-teman temukan tempat enak</span>
              {!isVerified && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                  TERKUNCI
                </div>
              )}
            </button>
          </div>

          {!isVerified && (
            <div className="mt-3 bg-orange-50 border border-orange-200 rounded-xl p-3 flex gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-orange-700">
                <strong>Kunjungan belum terverifikasi.</strong> Review publik tidak bisa dipublish.
                Review akan tersimpan sebagai jurnal pribadi tanpa badge Kunjungan Terverifikasi.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border p-4 pb-safe">
        <div className="flex flex-col gap-2">
          {canPublish ? (
            <Button
              fullWidth
              size="lg"
              onClick={handlePublish}
              disabled={publishing}
              className="gap-2"
            >
              {publishing ? 'Mempublikasikan...' : '🚀 Publish Review Terverifikasi'}
            </Button>
          ) : (
            <Button fullWidth size="lg" onClick={handleSavePrivate}>
              💾 Simpan ke Jurnalku
            </Button>
          )}
          {canPublish && (
            <button onClick={handleSavePrivate} className="text-sm text-textSecondary py-1 text-center">
              Simpan sebagai privat aja
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
