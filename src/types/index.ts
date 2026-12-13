export type VerificationStatus = 'none' | 'verified' | 'failed' | 'personal';

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  address: string;
  rating: number;
  reviewCount: number;
  priceRange: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
  image: string;
  coverImage: string;
  distance: string;
  lat: number;
  lng: number;
  tags: string[];
  ratings: {
    food: number;
    service: number;
    ambience: number;
    value: number;
  };
  highlights: string[];
  openHours: string;
  city?: string;
  featured?: boolean;
  bypassGps?: boolean;
}

export type Reaction = 'amazing' | 'yummy' | 'good' | 'okay' | 'not-for-me';
export type TasteTag =
  | 'sweet' | 'sour' | 'savory' | 'bitter' | 'umami' | 'spicy' | 'smoky'
  | 'rich' | 'creamy' | 'crispy' | 'fresh' | 'herby' | 'nutty' | 'caramelized'
  | 'balanced' | 'light' | 'aromatic'
  | 'too-sweet' | 'too-salty' | 'too-oily' | 'too-spicy';

export interface FoodImpression {
  id: string;
  dishName?: string;
  foodName?: string;
  reaction?: Reaction;
  tasteTags: TasteTag[];
  score?: number;
  photoUrl?: string;
  note?: string;
  finalImpression?: 'better' | 'same' | 'worse';
  timestamp?: string;
}

export interface RestaurantExperienceRating {
  ambience?: number;
  ambienceNote?: string;
  service?: number;
  serviceNote?: string;
  value?: number;
  wouldReturn?: boolean;
}

export interface OrderExperience {
  findEase?: 'easy' | 'okay' | 'hard';
  findNote?: string;
  rating?: 'easy' | 'okay' | 'difficult' | 'hard';
  tags: string[];
}

export interface WaitExperience {
  duration?: 'under-10' | '10-20' | '20-30' | 'over-30';
  feedback?: string;
}

export interface EnjoyExperience {
  ambienceTags: string[];
  comfort?: number;
  cleanliness?: number;
  atmosphere?: number;
  serviceQuality?: number;
  serviceTag?: string;
}

export interface LeaveExperience {
  paymentRating?: 'easy' | 'normal' | 'complicated';
  paymentTags: string[];
  valueRating?: 'worth-it' | 'good-value' | 'expensive' | 'not-worth';
  wouldReturn?: 'definitely' | 'maybe' | 'probably-not';
  overallRating?: number;
}

export interface Review {
  id: string;
  restaurantId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  verificationStatus: VerificationStatus;
  visitDate: string;
  arrivalTime?: string;
  completionTime?: string;
  foodImpressions: FoodImpression[];
  experience: RestaurantExperienceRating;
  orderExperience?: OrderExperience;
  waitExperience?: WaitExperience;
  enjoyExperience?: EnjoyExperience;
  leaveExperience?: LeaveExperience;
  overallRating?: number;
  overallNote?: string;
  photos: string[];
  isPublished: boolean;
  isDraft: boolean;
  publishedAt?: string;
}

export interface VisitSession {
  restaurantId: string;
  startTime: string;
  arrivalTime?: string;
  completionTime?: string;
  gpsVerified: boolean;
  qrVerified: boolean;
  status: VerificationStatus;
  sessionStatus?: 'active' | 'completed';
}

export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  verifiedVisits: number;
  publishedReviews: number;
  tasteTags: TasteTag[];
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  total?: number;
}

export interface PublicReview {
  id: string;
  restaurantId: string;
  userName: string;
  userAvatar: string;
  verificationStatus: VerificationStatus;
  visitDate: string;
  overallRating: number;
  foodScore?: number;
  reaction?: Reaction;
  tasteTags: TasteTag[];
  note: string;
  photos: string[];
  experience: RestaurantExperienceRating;
}

export type Screen =
  | 'onboarding'
  | 'login'
  | 'register'
  | 'home'
  | 'restaurant-detail'
  | 'verification'
  | 'arrive'
  | 'order'
  | 'wait'
  | 'bite-to-rate'
  | 'enjoy'
  | 'restaurant-review'
  | 'leave'
  | 'dining-story'
  | 'review-summary'
  | 'publish-success'
  | 'journal'
  | 'profile'
  | 'review-hub'
  | 'gps-verify'
  | 'settings'
  | 'notifications';
