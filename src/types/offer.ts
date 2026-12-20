export type OfferType = 'Apartment' | 'Room' | 'House' | 'Hotel';

export type Offer = {
  id: string;
  city: string;
  location: {
    latitude: number;
    longitude: number;
  };
  title: string;
  type: OfferType;
  previewImage: string;
  isPremium: boolean;
  isFavorite: boolean;
  price: number;
  rating: number;
};

export type Listing = Omit<Offer, 'isFavorite'>;

export type OfferDetails = Omit<Offer, 'previewImage'> & {
  images: string[];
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
