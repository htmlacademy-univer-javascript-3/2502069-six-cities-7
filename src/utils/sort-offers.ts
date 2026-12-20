import type {Listing} from '../types/offer';

export enum SortOrder {
  Popular = 'Popular',
  PriceAscending = 'Price: low to high',
  PriceDescending = 'Price: high to low',
  RatingDescending = 'Top rated first',
}

export function sortOffers(offers: readonly Listing[], order: SortOrder): readonly Listing[] {
  switch (order) {
    case SortOrder.PriceAscending:
      return [...offers].sort((first, second) => first.price - second.price);
    case SortOrder.PriceDescending:
      return [...offers].sort((first, second) => second.price - first.price);
    case SortOrder.RatingDescending:
      return [...offers].sort((first, second) => second.rating - first.rating);
    case SortOrder.Popular:
      return offers;
  }
}
