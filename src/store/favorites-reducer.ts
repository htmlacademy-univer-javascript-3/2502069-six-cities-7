import {createReducer} from '@reduxjs/toolkit';
import type {Offer} from '../types/offer';
import {setUser} from './action';
import {changeFavorite, fetchFavorites} from './favorite-action';

type FavoritesState = {
  items: Offer[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  requestId?: string;
  pending: Partial<Record<string, string>>;
};

const initialState: FavoritesState = {items: [], status: 'idle', pending: {}};

export const favoritesReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setUser, () => initialState)
    .addCase(fetchFavorites.pending, (state, {meta}) => {
      state.status = 'loading';
      state.requestId = meta.requestId;
    })
    .addCase(fetchFavorites.fulfilled, (state, {meta, payload}) => {
      if (state.requestId === meta.requestId) {
        state.items = payload;
        state.status = 'ready';
      }
    })
    .addCase(fetchFavorites.rejected, (state, {meta}) => {
      if (state.requestId === meta.requestId) {
        state.status = 'error';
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
        state.items.push(payload);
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
