import { useMemo } from 'react';
import { MapPin, Clock, ChevronRight, Zap, Compass, Star } from 'lucide-react';
import { useApp, reviewCooldown } from '../store/AppContext';
import { RESTAURANTS } from '../data/restaurants';
import { Card, Button } from '../components/ui';
import type { Restaurant } from '../types';

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDaysLeft(nextDate: Date): string {
  const diff = nextDate.getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Hari ini';
  if (days === 1) return '1 hari lagi';
  return `${days} hari lagi`;
}

function RestaurantCard({ r, onReview, onDetail }: {
  r: Restaurant; onReview: () => void; onDetail: () => void;
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-border/60 last:border-0">
      <button onClick={onDetail} className="flex-shrink-0">
        <img src={r.image} alt={r.name} className="w-14 h-14 rounded-2xl object-cover" />
      </button>
      <div className="flex-1 min-w-0" onClick={onDetail}>
        <p className="font-semibold text-sm text-textPrimary truncate">{r.name}</p>
        <p className="text-xs text-textSecondary truncate">{r.cuisine} · {r.distance}</p>
      </div>
      <button
        onClick={onReview}
        className="flex-shrink-0 flex items-center gap-1 bg-primary text-white text-xs font-semibold px-3 py-1.5 rounded-full active:scale-95 transition-transform"
      >
        <Zap className="w-3 h-3" /> Review
      </button>
    </div>
  );
}

export function ReviewHubScreen() {
  const { navigate, startVisit, getJournalReviews, userLocation, locationStatus, requestUserLocation } = useApp();

  const allReviews = getJournalReviews();
  const publishedReviews = allReviews.filter(rv => rv.isPublished);

  // Cooldown status per reviewed restaurant
  const reviewedRestaurants = useMemo(() => {
    const ids = [...new Set(publishedReviews.map(rv => rv.restaurantId))];
    return ids.map(id => {
      const r = RESTAURANTS.find(x => x.id === id);
      if (!r) return null;
      const { canReview, nextDate } = reviewCooldown(allReviews, id);
      const lastReview = publishedReviews
        .filter(rv => rv.restaurantId === id)
        .sort((a, b) => new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime())[0];
      return { r, canReview, nextDate, visitCount: publishedReviews.filter(rv => rv.restaurantId === id).length, lastReview };
    }).filter(Boolean) as { r: Restaurant; canReview: boolean; nextDate: Date | null; visitCount: number; lastReview: typeof publishedReviews[0] }[];
  }, [allReviews, publishedReviews]);

  const readyToReview = reviewedRestaurants.filter(x => x.canReview);
  const onCooldown = reviewedRestaurants.filter(x => !x.canReview);

  // GPS: nearest unreviewed restaurant
  const nearestUnreviewed = useMemo(() => {
    if (locationStatus !== 'granted' || !userLocation) return null;
    const reviewedIds = new Set(publishedReviews.map(rv => rv.restaurantId));
    return RESTAURANTS
      .filter(r => !reviewedIds.has(r.id))
      .map(r => ({ r, dist: haversineDistance(userLocation.lat, userLocation.lng, r.lat, r.lng) }))
      .sort((a, b) => a.dist - b.dist)[0] ?? null;
  }, [locationStatus, userLocation, publishedReviews]);

  // GPS: nearest ready-to-review restaurant
  const nearestReady = useMemo(() => {
    if (locationStatus !== 'granted' || !userLocation || readyToReview.length === 0) return null;
    return readyToReview
      .map(x => ({ ...x, dist: haversineDistance(userLocation.lat, userLocation.lng, x.r.lat, x.r.lng) }))
      .sort((a, b) => a.dist - b.dist)[0];
  }, [locationStatus, userLocation, readyToReview]);

  const gpsTarget = nearestReady ?? nearestUnreviewed;

  // Stats
  const totalReviews = publishedReviews.length;
  const uniqueRestos = new Set(publishedReviews.map(rv => rv.restaurantId)).size;

  const goToRestaurant = (r: Restaurant) => navigate('restaurant-detail', r);

  return (
    <div className="min-h-screen bg-bg pb-24">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-5 pb-4 border-b border-border/60 sticky top-0 z-20">
        <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-0.5">Review!</p>
        <h1 className="text-2xl font-extrabold text-textPrimary">Jejak Kulinermu</h1>
      </div>

      <div className="px-5 pt-5 space-y-6">

        {/* Stats strip */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Review', value: totalReviews, icon: '📝' },
            { label: 'Restoran', value: uniqueRestos, icon: '🏪' },
            { label: 'Pekan Ini', value: publishedReviews.filter(rv => Date.now() - new Date(rv.publishedAt!).getTime() < 7*24*60*60*1000).length, icon: '🔥' },
          ].map(s => (
            <Card key={s.label} className="p-3 text-center">
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="text-xl font-extrabold text-textPrimary">{s.value}</div>
              <div className="text-[10px] text-textSecondary font-medium mt-0.5">{s.label}</div>
            </Card>
          ))}
        </div>

        {/* GPS card */}
        {locationStatus === 'idle' || locationStatus === 'denied' ? (
          <Card className="p-4 flex items-center gap-3 bg-primary/5 border-primary/20">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-textPrimary">Aktifkan lokasi</p>
              <p className="text-xs text-textSecondary">Temukan restoran terdekat untuk direview</p>
            </div>
            <button
              onClick={requestUserLocation}
              className="text-xs font-semibold text-primary flex-shrink-0"
            >
              Aktifkan
            </button>
          </Card>
        ) : locationStatus === 'requesting' ? (
          <Card className="p-4 flex items-center gap-3 bg-primary/5">
            <Compass className="w-5 h-5 text-primary animate-spin" />
            <p className="text-sm text-textSecondary">Mencari lokasimu…</p>
          </Card>
        ) : gpsTarget ? (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-primary" />
              <p className="text-xs font-semibold text-primary uppercase tracking-wider">
                {nearestReady ? 'Siap direview · Terdekat' : 'Belum pernah review · Terdekat'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <img src={gpsTarget.r.image} alt={gpsTarget.r.name} className="w-14 h-14 rounded-2xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-textPrimary truncate">{gpsTarget.r.name}</p>
                <p className="text-xs text-textSecondary">{gpsTarget.r.cuisine}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-xs font-medium text-textSecondary">{gpsTarget.r.rating} · {gpsTarget.r.distance}</span>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => startVisit(gpsTarget.r)}
                className="flex-shrink-0 gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                Review
              </Button>
            </div>
          </Card>
        ) : null}

        {/* Ready to review again */}
        {readyToReview.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-textPrimary">Siap Direview Lagi</h2>
              <span className="text-xs bg-mint/15 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">{readyToReview.length} restoran</span>
            </div>
            <Card className="px-4 py-1 divide-y divide-border/60">
              {readyToReview.map(({ r }) => (
                <RestaurantCard
                  key={r.id}
                  r={r}
                  onReview={() => startVisit(r)}
                  onDetail={() => goToRestaurant(r)}
                />
              ))}
            </Card>
          </div>
        )}

        {/* On cooldown */}
        {onCooldown.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-textPrimary">Sudah Review Minggu Ini</h2>
            </div>
            <Card className="px-4 py-1">
              {onCooldown.map(({ r, nextDate, visitCount }) => (
                <button
                  key={r.id}
                  onClick={() => goToRestaurant(r)}
                  className="flex items-center gap-3 py-3 border-b border-border/60 last:border-0 w-full text-left"
                >
                  <img src={r.image} alt={r.name} className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 opacity-70" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-textPrimary truncate">{r.name}</p>
                    <p className="text-xs text-textSecondary">{visitCount}× dikunjungi</p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-1 text-xs text-textSecondary bg-gray-100 px-2.5 py-1 rounded-full">
                    <Clock className="w-3 h-3" />
                    {nextDate ? formatDaysLeft(nextDate) : ''}
                  </div>
                </button>
              ))}
            </Card>
          </div>
        )}

        {/* CTA explore */}
        <div>
          <h2 className="text-base font-bold text-textPrimary mb-3">Mau coba tempat baru?</h2>
          <button
            onClick={() => navigate('home')}
            className="w-full flex items-center justify-between p-4 bg-surface border border-border rounded-2xl active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Compass className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-textPrimary">Jelajahi Restoran</p>
                <p className="text-xs text-textSecondary">Temukan tempat yang belum pernah dicoba</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-textSecondary" />
          </button>
        </div>

        {/* Empty state */}
        {totalReviews === 0 && (
          <div className="text-center py-10">
            <p className="text-4xl mb-3">🍽️</p>
            <p className="font-bold text-textPrimary mb-1">Belum ada review</p>
            <p className="text-sm text-textSecondary mb-5">Mulai jejak kulinermu dengan review pertama!</p>
            <Button onClick={() => navigate('home')} size="lg" className="gap-2">
              <Compass className="w-4 h-4" /> Jelajahi Restoran
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}
