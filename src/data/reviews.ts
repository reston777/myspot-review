import type { PublicReview, User } from '../types';

export const PUBLIC_REVIEWS: PublicReview[] = [];

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Reston Feliciano',
  username: '@rest777',
  avatar: 'https://i.pravatar.cc/80?img=58',
  bio: 'Food explorer 🍜 | Berbasis di Jakarta | Selalu nyari tempat makan enak!',
  verifiedVisits: 12,
  publishedReviews: 8,
  tasteTags: ['savory', 'rich', 'fresh'],
  achievements: [
    { id: 'a1', title: 'Penjelajah Rasa', description: 'Sudah coba 5 masakan berbeda', icon: '🗺️', unlocked: true },
    { id: 'a2', title: 'Pecinta Ramen', description: 'Sudah kunjungi 3 tempat ramen', icon: '🍜', unlocked: true },
    { id: 'a3', title: 'Pemburu Dessert', description: 'Review 5 dessert dulu ya!', icon: '🍰', unlocked: false, progress: 3, total: 5 },
    { id: 'a4', title: 'Penjelajah Kuliner Lokal', description: 'Kunjungi 10 restoran Indonesia', icon: '🇮🇩', unlocked: false, progress: 7, total: 10 },
    { id: 'a5', title: 'Reviewer Terverifikasi', description: 'Raih 5 review terverifikasi', icon: '✓', unlocked: true },
  ],
};

export const getReviewsByRestaurant = (restaurantId: string) =>
  PUBLIC_REVIEWS.filter(r => r.restaurantId === restaurantId);
