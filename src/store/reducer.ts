import {createReducer} from '@reduxjs/toolkit';
import {cities, type CityName} from '../const';
import type {Offer} from '../types/offer';
import {changeCity, loadOffers} from './action';

type OffersState = {
  city: CityName;
  offers: readonly Offer[];
};

const initialState: OffersState = {
  city: cities[0],
  offers: [],
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = [...action.payload];
    });
});
