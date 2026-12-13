import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  Screen, Restaurant, Review, VisitSession, FoodImpression,
  RestaurantExperienceRating, VerificationStatus,
  OrderExperience, WaitExperience, EnjoyExperience, LeaveExperience,
} from '../types';
import { CURRENT_USER } from '../data/reviews';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
}

interface AppState {
  screen: Screen;
  selectedRestaurant: Restaurant | null;
  visitSession: VisitSession | null;
  currentDraft: Partial<Review> | null;
  reviewMode: boolean;
  userLocation: UserLocation | null;
  locationStatus: LocationStatus;
  reviews: Review[];
  toasts: Toast[];
  user: typeof CURRENT_USER;
}

const REVIEW_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

export function reviewCooldown(
  reviews: Review[],
  restaurantId: string
): { canReview: boolean; nextDate: Date | null } {
  const last = reviews
    .filter(r => r.restaurantId === restaurantId && r.isPublished && r.publishedAt)
    .sort((a, b) => new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime())[0];
  if (!last) return { canReview: true, nextDate: null };
  const nextDate = new Date(new Date(last.publishedAt!).getTime() + REVIEW_COOLDOWN_MS);
  return Date.now() >= nextDate.getTime()
    ? { canReview: true, nextDate: null }
    : { canReview: false, nextDate };
}

interface AppActions {
  navigate: (screen: Screen, restaurant?: Restaurant) => void;
  setReviewMode: (active: boolean) => void;
  requestUserLocation: () => void;
  startVisit: (restaurant: Restaurant) => void;
  setVerificationStatus: (gpsVerified: boolean, qrVerified: boolean) => void;
  updateDraftImpression: (impression: FoodImpression) => void;
  updateDraftExperience: (experience: RestaurantExperienceRating) => void;
  updateDraftNote: (note: string) => void;
  updateDraftOrder: (order: Partial<OrderExperience>) => void;
  updateDraftWait: (wait: Partial<WaitExperience>) => void;
  updateDraftEnjoy: (enjoy: Partial<EnjoyExperience>) => void;
  updateDraftLeave: (leave: Partial<LeaveExperience>) => void;
  finishVisit: () => void;
  saveDraftToJournal: () => void;
  publishReview: () => void;
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
  getJournalReviews: () => Review[];
  resumeDraft: (review: Review) => void;
  discardDraft: () => void;
  clearAllReviews: () => void;
}

const AppContext = createContext<AppState & AppActions | null>(null);

const STORAGE_KEY = 'myspot_reviews';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialScreen: Screen = (() => {
    if (localStorage.getItem('btr_logged_in')) return 'home';
    if (localStorage.getItem('btr_onboarded')) return 'login';
    return 'onboarding';
  })();
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [visitSession, setVisitSession] = useState<VisitSession | null>(null);
  const [currentDraft, setCurrentDraft] = useState<Partial<Review> | null>(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const user = CURRENT_USER;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews)); } catch {}
  }, [reviews]);

  // Auto-request GPS on app open
  useEffect(() => {
    if (navigator.geolocation) {
      setLocationStatus('requesting');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
          setLocationStatus('granted');
        },
        (err) => {
          setLocationStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      setLocationStatus('unavailable');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentDraft) {
      try { localStorage.setItem('myspot_draft', JSON.stringify(currentDraft)); } catch {}
    }
  }, [currentDraft]);

  const navigate = useCallback((s: Screen, restaurant?: Restaurant) => {
    if (restaurant) setSelectedRestaurant(restaurant);
    setScreen(s);
    window.scrollTo(0, 0);
  }, []);

  const requestUserLocation = useCallback(() => {
    if (!navigator.geolocation) { setLocationStatus('unavailable'); return; }
    setLocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setLocationStatus('granted');
      },
      (err) => {
        setLocationStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const startVisit = useCallback((restaurant: Restaurant) => {
    const { canReview, nextDate } = reviewCooldown(reviews, restaurant.id);
    if (!canReview) {
      const tanggal = nextDate!.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
      const id = `toast_${Date.now()}`;
      setToasts(prev => [...prev, { id, message: `Bisa review lagi pada ${tanggal}`, type: 'info' }]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
      return;
    }
    setSelectedRestaurant(restaurant);
    const session: VisitSession = {
      restaurantId: restaurant.id,
      startTime: new Date().toISOString(),
      gpsVerified: false,
      qrVerified: false,
      status: 'none',
      sessionStatus: 'active',
    };
    setVisitSession(session);
    const draft: Partial<Review> = {
      id: `review_${Date.now()}`,
      restaurantId: restaurant.id,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      verificationStatus: 'none',
      visitDate: new Date().toISOString().split('T')[0],
      arrivalTime: new Date().toISOString(),
      foodImpressions: [],
      experience: {},
      photos: [],
      isPublished: false,
      isDraft: true,
    };
    setCurrentDraft(draft);
    navigate('gps-verify');
  }, [user, navigate]);

  const setVerificationStatus = useCallback((gpsVerified: boolean, qrVerified: boolean) => {
    const status: VerificationStatus =
      gpsVerified && qrVerified ? 'verified' :
      !gpsVerified || !qrVerified ? 'personal' : 'failed';

    const arrivalTime = new Date().toISOString();
    setVisitSession(prev => prev ? { ...prev, gpsVerified, qrVerified, status, arrivalTime } : prev);
    setCurrentDraft(prev => prev ? { ...prev, verificationStatus: status, arrivalTime } : prev);
  }, []);

  const updateDraftImpression = useCallback((impression: FoodImpression) => {
    setCurrentDraft(prev => {
      if (!prev) return prev;
      const existing = prev.foodImpressions?.find(i => i.id === impression.id);
      const updated = existing
        ? prev.foodImpressions!.map(i => i.id === impression.id ? impression : i)
        : [...(prev.foodImpressions ?? []), impression];
      return { ...prev, foodImpressions: updated };
    });
  }, []);

  const updateDraftExperience = useCallback((experience: RestaurantExperienceRating) => {
    setCurrentDraft(prev => prev ? { ...prev, experience } : prev);
  }, []);

  const updateDraftNote = useCallback((note: string) => {
    setCurrentDraft(prev => prev ? { ...prev, overallNote: note } : prev);
  }, []);

  const updateDraftOrder = useCallback((order: Partial<OrderExperience>) => {
    setCurrentDraft(prev => prev ? {
      ...prev,
      orderExperience: { tags: [], ...prev.orderExperience, ...order },
    } : prev);
  }, []);

  const updateDraftWait = useCallback((wait: Partial<WaitExperience>) => {
    setCurrentDraft(prev => prev ? {
      ...prev,
      waitExperience: { ...prev.waitExperience, ...wait },
    } : prev);
  }, []);

  const updateDraftEnjoy = useCallback((enjoy: Partial<EnjoyExperience>) => {
    setCurrentDraft(prev => prev ? {
      ...prev,
      enjoyExperience: { ambienceTags: [], ...prev.enjoyExperience, ...enjoy },
    } : prev);
  }, []);

  const updateDraftLeave = useCallback((leave: Partial<LeaveExperience>) => {
    setCurrentDraft(prev => prev ? {
      ...prev,
      leaveExperience: { paymentTags: [], ...prev.leaveExperience, ...leave },
      ...(leave.overallRating !== undefined ? { overallRating: leave.overallRating } : {}),
    } : prev);
  }, []);

  const finishVisit = useCallback(() => {
    const completionTime = new Date().toISOString();
    setVisitSession(prev => prev ? { ...prev, completionTime, sessionStatus: 'completed' } : prev);
    setCurrentDraft(prev => {
      if (!prev) return prev;
      return { ...prev, completionTime };
    });
    navigate('dining-story');
  }, [navigate]);

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = `toast_${Date.now()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  const saveDraftToJournal = useCallback(() => {
    if (!currentDraft) return;
    const review: Review = { ...currentDraft as Review, isDraft: true, isPublished: false };
    setReviews(prev => {
      const idx = prev.findIndex(r => r.id === review.id);
      return idx >= 0 ? prev.map(r => r.id === review.id ? review : r) : [...prev, review];
    });
    addToast('Tersimpan di Jurnalmu!', 'success');
  }, [currentDraft, addToast]);

  const publishReview = useCallback(() => {
    if (!currentDraft) return;
    const review: Review = {
      ...currentDraft as Review,
      isDraft: false,
      isPublished: true,
      publishedAt: new Date().toISOString(),
    };
    setReviews(prev => {
      const idx = prev.findIndex(r => r.id === review.id);
      return idx >= 0 ? prev.map(r => r.id === review.id ? review : r) : [...prev, review];
    });
    setCurrentDraft(review);
    setReviewMode(false);
    navigate('publish-success');
  }, [currentDraft, navigate]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const getJournalReviews = useCallback(() => reviews, [reviews]);

  const resumeDraft = useCallback((review: Review) => {
    setCurrentDraft(review);
    import('../data/restaurants').then(({ getRestaurantById }) => {
      const r = getRestaurantById(review.restaurantId);
      if (r) {
        setSelectedRestaurant(r);
        setVisitSession({
          restaurantId: review.restaurantId,
          startTime: review.visitDate,
          arrivalTime: review.arrivalTime,
          gpsVerified: review.verificationStatus === 'verified',
          qrVerified: review.verificationStatus === 'verified',
          status: review.verificationStatus,
          sessionStatus: 'active',
        });
      }
    });
    navigate('dining-story');
  }, [navigate]);

  const discardDraft = useCallback(() => {
    setCurrentDraft(null);
    setVisitSession(null);
    setReviewMode(false);
    navigate('home');
  }, [navigate]);

  const clearAllReviews = useCallback(() => {
    setReviews([]);
    setCurrentDraft(null);
    setVisitSession(null);
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem('myspot_draft'); } catch {}
  }, []);

  return (
    <AppContext.Provider value={{
      screen, selectedRestaurant, visitSession, currentDraft, reviewMode,
      userLocation, locationStatus, reviews, toasts, user,
      navigate, setReviewMode, requestUserLocation, startVisit, setVerificationStatus,
      updateDraftImpression, updateDraftExperience, updateDraftNote,
      updateDraftOrder, updateDraftWait, updateDraftEnjoy, updateDraftLeave,
      finishVisit, saveDraftToJournal, publishReview,
      addToast, removeToast, getJournalReviews, resumeDraft, discardDraft, clearAllReviews,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
