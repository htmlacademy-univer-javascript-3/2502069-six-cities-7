import {createSelector} from '@reduxjs/toolkit';
import type {RootState} from './index';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.items;
export const selectOffersStatus = (state: RootState) => state.offers.status;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city === city),
);

export const selectFavoriteOffers = (state: RootState) => state.favorites.items;

export const selectFavoriteIds = createSelector(
  [selectFavoriteOffers],
  (offers) => new Set(offers.map((offer) => offer.id)),
);

export const selectFavoriteCount = createSelector(
  [selectFavoriteOffers],
  (offers) => offers.length,
);
