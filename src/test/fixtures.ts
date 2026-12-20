import type {ApiOffer, ApiOfferDetails} from '../services/offer-adapter';
import type {Listing, Offer} from '../types/offer';
import type {Review} from '../types/review';
import type {User} from '../types/user';

export const user: User = {name: 'Alex', email: 'alex@example.com', avatarUrl: '/alex.jpg'};
const location = {latitude: 48.8566, longitude: 2.3522};

export const listing: Listing = {
  id: 'room-1',
  city: 'Paris',
  location,
  title: 'Quiet room',
  type: 'Room',
  previewImage: '/room.jpg',
  isPremium: true,
  price: 90,
  rating: 4.2,
};

export const offer: Offer = {...listing, isFavorite: true};

export const apiOffer: ApiOffer = {...offer, city: {name: offer.city}, type: 'room'};

export const apiDetails: ApiOfferDetails = {
  ...apiOffer,
  images: ['/room.jpg'],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wifi'],
  description: 'A quiet room near the station.',
  host: {...user, isPro: false},
};

export const review: Review = {
  id: 'review-1',
  author: user,
  comment: 'Very quiet and comfortable.',
  rating: 4,
  date: '2025-03-01T00:00:00Z',
};

export const apiReview = {
  id: review.id,
  user,
  comment: review.comment,
  rating: review.rating,
  date: review.date,
};
