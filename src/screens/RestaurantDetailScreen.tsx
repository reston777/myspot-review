import { useState } from 'react';
import { ArrowLeft, MapPin, Clock, Star, ChevronRight, MessageSquare, Zap, CheckCircle2, BookOpen } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getReviewsByRestaurant } from '../data/reviews';
import { Card, RatingStars, VerifiedBadge, Button } from '../components/ui';

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐'
};
const TASTE_TAG_LABELS: Record<string, string> = {
  rich: 'Kaya Rasa', crispy: 'Renyah', creamy: 'Creamy', fresh: 'Segar',
  savory: 'Gurih', balanced: 'Seimbang', 'too-sweet': 'Terlalu Manis', 'too-salty': 'Terlalu Asin'
};

function RatingBar({ label, value, color, insights }: { label: string; value: number; color: string; insights?: string[] }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="text-xs text-textSecondary w-20 flex-shrink-0">{label}</span>
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${(value/5)*100}%` }} />
        </div>
        <span className="text-xs font-semibold text-textPrimary w-6 text-right">{value}</span>
      </div>
      {insights && insights.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-[88px]">
          {insights.map(chip => (
            <span key={chip} className="text-[10px] bg-gray-100 text-textSecondary px-2 py-0.5 rounded-full font-medium">
              {chip}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function getAggregatedInsights(reviews: ReturnType<typeof getReviewsByRestaurant>) {
  if (reviews.length === 0) return { food: [], service: [], ambience: [], value: [] };

  // Food: top 2 tasteTags by frequency
  const tagCounts: Record<string, number> = {};
  reviews.forEach(r => r.tasteTags.forEach(t => { tagCounts[t] = (tagCounts[t] ?? 0) + 1; }));
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([tag]) => TASTE_TAG_LABELS[tag] ?? tag.replace('-', ' '));

  // Service: how many gave ≥4 stars
  const highService = reviews.filter(r => (r.experience.service ?? 0) >= 4).length;
  const serviceInsights = highService > 0
    ? [`${highService} dari ${reviews.length} reviewer puas`]
    : [];

  // Ambience: how many gave ≥4 stars
  const highAmbience = reviews.filter(r => (r.experience.ambience ?? 0) >= 4).length;
  const ambienceInsights = highAmbience > 0
    ? [`${highAmbience} dari ${reviews.length} reviewer suka suasana`]
    : [];

  // Value: wouldReturn %
  const wouldReturnCount = reviews.filter(r => r.experience.wouldReturn).length;
  const valueInsights = wouldReturnCount > 0
    ? [`${Math.round((wouldReturnCount / reviews.length) * 100)}% mau kembali`]
    : [];

  return { food: topTags, service: serviceInsights, ambience: ambienceInsights, value: valueInsights };
}

export function RestaurantDetailScreen() {
  const { selectedRestaurant: r, navigate, startVisit, getJournalReviews } = useApp();
  const [showAllReviews, setShowAllReviews] = useState(false);

  if (!r) {
    navigate('home');
    return null;
  }

  const reviews = getReviewsByRestaurant(r.id);
  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 3);
  const insights = getAggregatedInsights(reviews);

  const userReviews = getJournalReviews();
  const alreadyReviewed = userReviews.some(rv => rv.restaurantId === r.id && !rv.isDraft);

  return (
    <div className="min-h-screen bg-bg pb-28">
      {/* Cover Image — taller, more immersive */}
      <div className="relative h-64">
        <img src={r.coverImage} alt={r.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />
        <button
          onClick={() => navigate('home')}
          className="absolute top-12 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md active:scale-95"
        >
          <ArrowLeft className="w-5 h-5 text-textPrimary" />
        </button>
        {/* Distance chip */}
        <div className="absolute top-12 right-4 bg-black/50 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {r.distance}
        </div>
        <div className="absolute bottom-5 left-4 right-4">
          <h1 className="text-[1.6rem] font-extrabold text-white mb-1.5 leading-tight">{r.name}</h1>
          <div className="flex items-center gap-2">
            <span className="bg-white/25 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full">{r.cuisine}</span>
            <span className="text-white/80 text-sm font-medium">{r.priceRange}</span>
            <div className="flex items-center gap-1 ml-auto bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 text-mango fill-mango" />
              <span className="text-white text-xs font-bold">{r.rating}</span>
              <span className="text-white/60 text-xs">({r.reviewCount})</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        {/* Info Card */}
        <Card className="p-4">
          <div className="space-y-2 mb-3.5">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-textSecondary flex-shrink-0" />
              <span className="text-sm text-textSecondary">{r.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-textSecondary flex-shrink-0" />
              <span className="text-sm text-textSecondary">{r.openHours}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border/60">
            {r.tags.map(tag => (
              <span key={tag} className="text-xs bg-gray-100 text-textSecondary px-2.5 py-1 rounded-full font-medium">{tag}</span>
            ))}
          </div>
        </Card>

        {/* Rating Breakdown */}
        <Card className="p-4">
          <div className="mb-3">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Rincian Rating</p>
            <h3 className="text-base font-bold text-textPrimary">Detail Penilaian</h3>
          </div>
          <div className="space-y-3">
            <RatingBar label="Makanan" value={r.ratings.food} color="bg-coral" insights={insights.food} />
            <RatingBar label="Pelayanan" value={r.ratings.service} color="bg-sky" insights={insights.service} />
            <RatingBar label="Suasana" value={r.ratings.ambience} color="bg-berry" insights={insights.ambience} />
            <RatingBar label="Harga" value={r.ratings.value} color="bg-mango" insights={insights.value} />
          </div>
        </Card>

        {/* Highlights */}
        <div>
          <div className="mb-3">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Yang bikin jatuh cinta</p>
            <h3 className="text-base font-bold text-textPrimary">Keunggulan</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {r.highlights.map(h => (
              <span key={h} className="flex items-center gap-1.5 text-xs bg-primary-soft text-primary px-3 py-1.5 rounded-full font-semibold">
                ✦ {h}
              </span>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Komunitas</p>
              <h3 className="text-base font-bold text-textPrimary flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-primary" />
                Ulasan ({reviews.length})
              </h3>
            </div>
          </div>
          <div className="space-y-3">
            {displayedReviews.map(rev => (
              <Card key={rev.id} className="p-4">
                <div className="flex items-start gap-3">
                  <img src={rev.userAvatar} alt={rev.userName} className="w-9 h-9 rounded-full object-cover ring-1 ring-border" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-textPrimary">{rev.userName}</span>
                      <VerifiedBadge status={rev.verificationStatus} />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <RatingStars rating={rev.overallRating} />
                      {rev.reaction && <span className="text-base">{REACTIONS[rev.reaction]}</span>}
                    </div>
                    {rev.tasteTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {rev.tasteTags.map(t => (
                          <span key={t} className="text-xs bg-gray-100 text-textSecondary px-2 py-0.5 rounded-full capitalize">
                            {TASTE_TAG_LABELS[t] ?? t.replace('-', ' ')}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-textSecondary mt-1.5 leading-relaxed line-clamp-3">{rev.note}</p>
                    {rev.photos[0] && (
                      <img src={rev.photos[0]} alt="" className="mt-2 w-full h-20 object-cover rounded-xl" />
                    )}
                    <p className="text-xs text-textSecondary/50 mt-2">{new Date(rev.visitDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {reviews.length > 3 && (
            <button
              onClick={() => setShowAllReviews(!showAllReviews)}
              className="w-full mt-3 py-3 text-sm text-primary font-semibold flex items-center justify-center gap-1.5 hover:bg-primary-soft rounded-2xl transition"
            >
              {showAllReviews ? 'Sembunyikan' : `Lihat semua ${reviews.length} ulasan`}
              <ChevronRight className={`w-4 h-4 transition-transform ${showAllReviews ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md border-t border-border/60 px-5 py-4 pb-safe">
        {alreadyReviewed ? (
          <button
            onClick={() => navigate('journal')}
            className="w-full flex items-center justify-between gap-3 py-3.5 px-4 bg-mint/10 border border-mint/30 rounded-2xl active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-mint flex-shrink-0" />
              <span className="font-semibold text-sm text-emerald-700">Kamu sudah pernah review di sini!</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-primary font-semibold flex-shrink-0">
              <BookOpen className="w-3.5 h-3.5" /> Jurnal
            </div>
          </button>
        ) : (
          <Button
            size="lg"
            fullWidth
            onClick={() => startVisit(r)}
            className="gap-2 shadow-feature"
          >
            <Zap className="w-5 h-5" />
            Review di {r.name} Sekarang!
          </Button>
        )}
      </div>
    </div>
  );
}
