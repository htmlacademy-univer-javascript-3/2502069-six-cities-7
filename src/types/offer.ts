export type Offer = {
  id: string;
  city: string;
  location: {
    latitude: number;
    longitude: number;
  };
  title: string;
  type: 'Apartment' | 'Room' | 'House' | 'Hotel';
  previewImage: string;
  images: string[];
  isPremium: boolean;
  isFavorite: boolean;
  price: number;
  rating: number;
  bedrooms: number;
  maxAdults: number;
  goods: string[];
  description: string;
  host: {
    name: string;
    avatarUrl: string;
    isPro: boolean;
  };
};
