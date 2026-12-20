import {StatusCodes} from 'http-status-codes';
import {ApiRoute} from '../const';
import {isAxiosError} from 'axios';
import {api} from '../store';
import type {NewReview, Review} from '../types/review';
import {adaptOffer, type ApiOffer, type ApiOfferDetails} from './offer-adapter';

const MAX_NEARBY_OFFERS = 3;

type ApiReview = Omit<Review, 'author'> & {user: Review['author']};

function adaptReview({user, ...review}: ApiReview): Review {
  return {...review, author: user};
}

export async function postReview(id: string, review: NewReview): Promise<Review> {
  const {data} = await api.post<ApiReview>(`${ApiRoute.Comments}/${encodeURIComponent(id)}`, review);
  return adaptReview(data);
}

export async function fetchOfferDetails(id: string, signal: AbortSignal) {
  const offerId = encodeURIComponent(id);
  const offer = await api.get<ApiOfferDetails>(`${ApiRoute.Offers}/${offerId}`, {signal}).catch((error: unknown) => {
    if (isAxiosError(error) && error.response?.status === StatusCodes.NOT_FOUND) {
      return null;
    }
    throw error;
  });
  if (!offer) {
    return null;
  }

  const [nearby, reviews] = await Promise.all([
    api.get<ApiOffer[]>(`${ApiRoute.Offers}/${offerId}${ApiRoute.Nearby}`, {signal}),
    api.get<ApiReview[]>(`${ApiRoute.Comments}/${offerId}`, {signal}),
  ]);

  return {
    offer: adaptOffer(offer.data),
    nearbyOffers: nearby.data.slice(0, MAX_NEARBY_OFFERS).map(adaptOffer),
    reviews: reviews.data.map(adaptReview),
  };
}
