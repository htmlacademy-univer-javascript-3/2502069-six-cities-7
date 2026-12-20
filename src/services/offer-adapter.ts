import type {Listing, Offer, OfferDetails} from '../types/offer';

type ApiCity = {name: string};
type ApiOfferType = 'apartment' | 'room' | 'house' | 'hotel';

export type ApiOffer = Omit<Offer, 'city' | 'type'> & {
  city: ApiCity;
  type: ApiOfferType;
};

export type ApiOfferDetails = Omit<OfferDetails, 'city' | 'type'> & {
  city: ApiCity;
  type: ApiOfferType;
};

const OFFER_TYPES: Record<ApiOfferType, Offer['type']> = {
  apartment: 'Apartment',
  room: 'Room',
  house: 'House',
  hotel: 'Hotel',
};

export function getListing(offer: Offer): Listing {
  const {id, city, location, title, type, previewImage, isPremium, price, rating} = offer;
  return {id, city, location, title, type, previewImage, isPremium, price, rating};
}

export function adaptOffer<T extends ApiOffer | ApiOfferDetails>({city, type, ...offer}: T) {
  return {...offer, city: city.name, type: OFFER_TYPES[type]};
}
