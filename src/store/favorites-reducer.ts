import {createReducer} from '@reduxjs/toolkit';
import {getListing} from '../services/offer-adapter';
import type {Listing} from '../types/offer';
import {RequestStatus} from '../const';
import {fetchOffers} from './api-action';
import {setSessionError, setUser} from './action';
import {changeFavorite, fetchFavorites} from './favorite-action';

type FavoritesState = {
  items: Listing[];
  status: RequestStatus;
  requestId?: string;
  pending: Partial<Record<string, string>>;
};

const initialState: FavoritesState = {items: [], status: RequestStatus.Idle, pending: {}};

export const favoritesReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setUser, () => initialState)
    .addCase(setSessionError, () => initialState)
    .addCase(fetchOffers.pending, (state, {meta}) => {
      if (state.status === RequestStatus.Idle) {
        state.requestId = meta.requestId;
      }
    })
    .addCase(fetchOffers.fulfilled, (state, {meta, payload}) => {
      if (state.status === RequestStatus.Idle && state.requestId === meta.requestId) {
        delete state.requestId;
        state.items = payload.filter((offer) => offer.isFavorite).map(getListing);
        state.status = RequestStatus.Ready;
      }
    })
    .addCase(fetchFavorites.pending, (state, {meta}) => {
      state.status = RequestStatus.Loading;
      state.requestId = meta.requestId;
    })
    .addCase(fetchFavorites.fulfilled, (state, {meta, payload}) => {
      if (state.requestId === meta.requestId) {
        delete state.requestId;
        state.items = payload.map(getListing);
        state.status = RequestStatus.Ready;
      }
    })
    .addCase(fetchFavorites.rejected, (state, {meta}) => {
      if (state.requestId === meta.requestId) {
        delete state.requestId;
        state.status = RequestStatus.Error;
      }
    })
    .addCase(changeFavorite.pending, (state, {meta}) => {
      state.pending[meta.arg.id] = meta.requestId;
    })
    .addCase(changeFavorite.fulfilled, (state, {meta, payload}) => {
      if (state.pending[meta.arg.id] !== meta.requestId) {
        return;
      }

      delete state.pending[meta.arg.id];
      const index = state.items.findIndex((offer) => offer.id === payload.id);
      if (payload.isFavorite && index === -1) {
        state.items.push(getListing(payload));
      } else if (!payload.isFavorite && index !== -1) {
        state.items.splice(index, 1);
      }
    })
    .addCase(changeFavorite.rejected, (state, {meta}) => {
      if (state.pending[meta.arg.id] === meta.requestId) {
        delete state.pending[meta.arg.id];
      }
    });
});
