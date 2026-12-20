import {createReducer} from '@reduxjs/toolkit';
import {CITIES, RequestStatus, type CityName} from '../const';
import {getListing} from '../services/offer-adapter';
import type {Listing} from '../types/offer';
import {changeCity} from './action';
import {fetchOffers} from './api-action';

type OffersState = {
  city: CityName;
  items: readonly Listing[];
  status: RequestStatus;
  requestId?: string;
};

const initialState: OffersState = {
  city: CITIES[0],
  items: [],
  status: RequestStatus.Loading,
};

export const offersReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, {payload}) => {
      state.city = payload;
    })
    .addCase(fetchOffers.pending, (state, {meta}) => {
      state.requestId = meta.requestId;
      state.status = RequestStatus.Loading;
    })
    .addCase(fetchOffers.fulfilled, (state, {meta, payload}) => {
      if (state.requestId && state.requestId !== meta.requestId) {
        return;
      }
      state.items = payload.map(getListing);
      state.status = RequestStatus.Ready;
    })
    .addCase(fetchOffers.rejected, (state, {meta}) => {
      if (state.requestId && state.requestId !== meta.requestId) {
        return;
      }
      state.status = RequestStatus.Error;
    });
});
