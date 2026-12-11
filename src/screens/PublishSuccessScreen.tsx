import { useEffect, useState } from 'react';
import { CheckCircle2, Star, BookOpen, ArrowLeft } from 'lucide-react';

const TASTE_TAG_LABELS: Record<string, string> = {
  rich: 'Kaya Rasa', crispy: 'Renyah', creamy: 'Creamy', fresh: 'Segar',
  savory: 'Gurih', balanced: 'Seimbang', 'too-sweet': 'Terlalu Manis', 'too-salty': 'Terlalu Asin'
};
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, VerifiedBadge, RatingStars } from '../components/ui';

const CONFETTI_COLORS = ['#6C3BFF', '#FF6B6B', '#FFB938', '#42CBA5', '#55B9F5', '#FF8FBA'];

function Confetti() {
  const [items] = useState(() =>
    Array.from({ length: 24 }, (_, i) => ({
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 2}s`,
      duration: `${2 + Math.random() * 2}s`,
      size: `${6 + Math.random() * 8}px`,
    }))
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {items.map(item => (
        <div
          key={item.id}
          className="absolute rounded-sm"
          style={{
            left: item.left,
            top: '-20px',
            width: item.size,
            height: item.size,
            backgroundColor: item.color,
            animation: `confetti-fall ${item.duration} ${item.delay} ease-in forwards`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐'
};

function calcPoints(draft: NonNullable<ReturnType<typeof useApp>['currentDraft']>, verified: boolean) {
  let pts = 30; // base publish
  if (verified) pts += 20;
  const imp = draft.foodImpressions?.[0];
  if (draft.photos && draft.photos.length > 0) pts += 15;
  if (draft.overallNote) pts += 10;
  if (imp?.tasteTags && imp.tasteTags.length > 0) pts += 10;
  if (draft.experience?.ambience) pts += 5;
  return pts;
}

export function PublishSuccessScreen() {
  const { currentDraft, selectedRestaurant: r, visitSession, navigate } = useApp();
  const [showConfetti, setShowConfetti] = useState(true);
  const [animateIn, setAnimateIn] = useState(false);
  const [showPoints, setShowPoints] = useState(false);

  const verified = visitSession?.status === 'verified';
  const points = currentDraft ? calcPoints(currentDraft, verified) : 0;
  const [displayedPoints, setDisplayedPoints] = useState(0);

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
    setTimeout(() => setShowPoints(true), 800);
    setTimeout(() => setShowConfetti(false), 4000);
  }, []);

  useEffect(() => {
    if (!showPoints || points === 0) return;
    const duration = 1200;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayedPoints(Math.round(eased * points));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [showPoints, points]);

  if (!r || !currentDraft) return null;

  const imp = currentDraft.foodImpressions?.[0];

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-5 py-12 relative overflow-hidden">
      {showConfetti && <Confetti />}

      {/* Background circles */}
      <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-primary/5 -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-mint/10 translate-x-1/4 translate-y-1/4" />

      <div className={clsx(
        'w-full max-w-sm space-y-5 transition-all duration-500 relative z-20',
        animateIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}>
        {/* Success icon */}
        <div className="text-center">
          <div className="relative inline-block">
            <div className="w-20 h-20 bg-mint/15 rounded-full flex items-center justify-center mx-auto animate-bounce-in">
              <CheckCircle2 className="w-10 h-10 text-mint" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-mint/30 animate-pulse-ring" />
          </div>
          <h1 className="text-2xl font-bold text-textPrimary mt-4">Review Berhasil Dipublikasikan! 🎉</h1>
          <p className="text-sm text-textSecondary mt-1">Pengalamanmu sekarang bantu teman-teman temukan tempat makan enak</p>
        </div>

        {/* Review preview card */}
        <div className="bg-surface rounded-2xl shadow-card p-4">
          <div className="flex items-start gap-3 mb-3">
            <img src={r.image} alt={r.name} className="w-14 h-14 rounded-xl object-cover" />
            <div>
              <h3 className="font-bold text-textPrimary">{r.name}</h3>
              <p className="text-xs text-textSecondary">{r.cuisine}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <VerifiedBadge status={visitSession?.status ?? 'personal'} />
              </div>
            </div>
          </div>

          {imp && (
            <div className="border-t border-border pt-3">
              <div className="flex items-center gap-2">
                {imp.reaction && <span className="text-xl">{REACTIONS[imp.reaction]}</span>}
                {imp.score && <RatingStars rating={imp.score} size="sm" />}
              </div>
              {imp.tasteTags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {imp.tasteTags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-xs bg-primary-soft text-primary px-2 py-0.5 rounded-full capitalize">
                      {TASTE_TAG_LABELS[tag] ?? tag.replace('-', ' ')}
                    </span>
                  ))}
                </div>
              )}
              {currentDraft.overallNote && (
                <p className="text-xs text-textSecondary mt-2 line-clamp-2 italic">
                  "{currentDraft.overallNote}"
                </p>
              )}
            </div>
          )}
        </div>

        {/* Poin earned */}
        <div className={`transition-all duration-500 ${showPoints ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-4 border border-primary/20 flex items-center justify-between">
            <div>
              <p className="text-xs text-textSecondary font-medium">Poin yang kamu dapatkan</p>
              <p className="text-2xl font-bold text-primary mt-0.5">+{displayedPoints} <span className="text-sm font-semibold">poin</span></p>
            </div>
            <div className="text-right space-y-0.5">
              <div className="text-xs text-textSecondary">📝 Review publish <span className="text-primary font-semibold">+30</span></div>
              {verified && <div className="text-xs text-textSecondary">📍 GPS verified <span className="text-primary font-semibold">+20</span></div>}
              {currentDraft.photos && currentDraft.photos.length > 0 && <div className="text-xs text-textSecondary">📸 Upload foto <span className="text-primary font-semibold">+15</span></div>}
              {currentDraft.overallNote && <div className="text-xs text-textSecondary">✍️ Tulis catatan <span className="text-primary font-semibold">+10</span></div>}
            </div>
          </div>
        </div>

        {/* Achievement unlock */}
        {verified && (
          <div className="bg-gradient-to-r from-mango/20 to-primary/10 rounded-2xl p-4 flex items-center gap-3 border border-mango/30 animate-fade-in">
            <span className="text-2xl">🏆</span>
            <div>
              <p className="text-xs font-semibold text-textPrimary">Pencapaian terbuka!</p>
              <p className="text-xs text-textSecondary">Reviewer Terverifikasi — Review kamu dihitung!</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2.5">
          <Button fullWidth size="lg" onClick={() => navigate('journal')} className="gap-2">
            <BookOpen className="w-5 h-5" />
            Lihat di Jurnalku
          </Button>
          <Button
            fullWidth
            variant="secondary"
            onClick={() => navigate('restaurant-detail', r)}
            className="gap-2"
          >
            <Star className="w-4 h-4" />
            Kembali ke {r.name}
          </Button>
          <Button
            fullWidth
            variant="ghost"
            onClick={() => navigate('home')}
            className="gap-2 text-textSecondary"
          >
            <ArrowLeft className="w-4 h-4" />
            Jelajahi Restoran Lain
          </Button>
        </div>
      </div>
    </div>
  );
}
