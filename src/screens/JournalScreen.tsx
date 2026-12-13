import { BookOpen, ChevronRight, Clock } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, VerifiedBadge, RatingStars, EmptyState, Button } from '../components/ui';
import { getRestaurantById } from '../data/restaurants';
import type { Review } from '../types';

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐'
};
const TASTE_TAG_LABELS: Record<string, string> = {
  rich: 'Kaya Rasa', crispy: 'Renyah', creamy: 'Creamy', fresh: 'Segar',
  savory: 'Gurih', balanced: 'Seimbang', 'too-sweet': 'Terlalu Manis', 'too-salty': 'Terlalu Asin'
};

function JournalCard({ review, onResume, onView }: {
  review: Review;
  onResume?: () => void;
  onView?: () => void;
}) {
  const r = getRestaurantById(review.restaurantId);
  const imp = review.foodImpressions?.[0];

  const handleCardClick = () => {
    if (review.isPublished) onView?.();
    else if (review.isDraft) onResume?.();
  };

  return (
    <Card className="overflow-hidden" hover onClick={handleCardClick}>
      <div className="flex gap-3 p-4">
        {r && <img src={r.image} alt={r.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm text-textPrimary leading-snug mb-0.5">{r?.name ?? 'Unknown'}</h3>
          <div className="flex items-center gap-2 mb-1.5">
            <VerifiedBadge status={review.verificationStatus} />
            <span className="text-xs text-textSecondary">{r?.cuisine} · {new Date(review.visitDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
          </div>

          <div className="flex items-center gap-2">
            {imp?.reaction && <span className="text-base">{REACTIONS[imp.reaction]}</span>}
            {imp?.score && <RatingStars rating={imp.score} size="sm" />}
          </div>

          {imp?.tasteTags && imp.tasteTags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {imp.tasteTags.slice(0, 2).map(tag => (
                <span key={tag} className="text-xs bg-gray-100 text-textSecondary px-2 py-0.5 rounded-full capitalize">
                  {TASTE_TAG_LABELS[tag] ?? tag.replace('-', ' ')}
                </span>
              ))}
            </div>
          )}

          {review.overallNote && (
            <p className="text-xs text-textSecondary mt-1.5 line-clamp-1 italic">"{review.overallNote}"</p>
          )}

          {imp?.photoUrl && (
            <img src={imp.photoUrl} alt="" className="mt-2 w-full h-14 object-cover rounded-lg" />
          )}
        </div>
      </div>

      {review.isDraft && !review.isPublished && (
        <div className="border-t border-border px-4 py-2.5 flex items-center justify-between bg-orange-50/50">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-orange-500" />
            <span className="text-xs font-semibold text-orange-600">Draft — Belum selesai</span>
          </div>
          <button
            onClick={onResume}
            className="text-xs text-primary font-semibold flex items-center gap-0.5"
          >
            Lanjutkan <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {review.isPublished && (
        <div className="border-t border-border px-4 py-2.5 flex items-center justify-between bg-mint/5">
          <span className="text-xs font-semibold text-emerald-600">✓ Dipublikasikan</span>
          <button onClick={onView} className="text-xs text-primary font-semibold flex items-center gap-0.5">
            Lihat <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </Card>
  );
}

export function JournalScreen() {
  const { getJournalReviews, navigate, resumeDraft, user } = useApp();
  const reviews = getJournalReviews();

  const drafts = reviews.filter(r => r.isDraft && !r.isPublished);
  const published = reviews.filter(r => r.isPublished);
  const privateOnly = reviews.filter(r => !r.isPublished && !r.isDraft);

  const totalRestaurants = new Set(reviews.map(r => r.restaurantId)).size;

  return (
    <div className="min-h-screen bg-bg pb-24">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-5 pb-5 border-b border-border/60 sticky top-0 z-20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Pribadimu</p>
            <h1 className="text-xl font-extrabold text-textPrimary flex items-center gap-2 leading-tight">
              <BookOpen className="w-5 h-5 text-primary" />
              Jurnalku
            </h1>
            <p className="text-sm text-textSecondary mt-0.5 font-medium">Kenangan kulinermu</p>
          </div>
          <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-primary ring-offset-1" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Dikunjungi', value: totalRestaurants, icon: '🏪' },
            { label: 'Review', value: reviews.length, icon: '📝' },
            { label: 'Dipublikasikan', value: published.length, icon: '🌍' },
          ].map(stat => (
            <div key={stat.label} className="bg-gray-50 rounded-xl p-3 text-center">
              <div className="text-lg">{stat.icon}</div>
              <div className="text-lg font-bold text-textPrimary">{stat.value}</div>
              <div className="text-xs text-textSecondary">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        {reviews.length === 0 ? (
          <EmptyState
            icon="📔"
            title="Jurnal kamu masih kosong"
            description="Mulai dengan review restoran untuk membangun kenangan kulinermu!"
            action={
              <Button onClick={() => navigate('home')}>Temukan Restoran</Button>
            }
          />
        ) : (
          <>
            {/* Drafts */}
            {drafts.length > 0 && (
              <section>
                <h2 className="text-sm font-bold text-textPrimary mb-2 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Lanjut dari Yang Terakhir
                </h2>
                <div className="space-y-3">
                  {drafts.map(review => (
                    <JournalCard
                      key={review.id}
                      review={review}
                      onResume={() => resumeDraft(review)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Published */}
            {published.length > 0 && (
              <section>
                <h2 className="text-sm font-bold text-textPrimary mb-2">🌍 Review Dipublikasikan</h2>
                <div className="space-y-3">
                  {published.map(review => (
                    <JournalCard
                      key={review.id}
                      review={review}
                      onView={() => navigate('restaurant-detail', getRestaurantById(review.restaurantId))}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Private */}
            {privateOnly.length > 0 && (
              <section>
                <h2 className="text-sm font-bold text-textPrimary mb-2">🔒 Entri Privat</h2>
                <div className="space-y-3">
                  {privateOnly.map(review => (
                    <JournalCard key={review.id} review={review} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
