import {createAsyncThunk} from '@reduxjs/toolkit';
import type {AxiosInstance} from 'axios';
import {ApiRoute, AuthorizationStatus, FavoriteStatus, RequestStatus} from '../const';
import {adaptOffer, type ApiOffer, type ApiOfferDetails} from '../services/offer-adapter';
import type {Offer} from '../types/offer';
import type {RootState} from './index';

type FavoriteThunkConfig = {extra: AxiosInstance; state: RootState};
type FavoriteChange = {id: string; isFavorite: boolean; previewImage: string};

export const fetchFavorites = createAsyncThunk<Offer[], void, FavoriteThunkConfig>(
  'favorites/fetch',
  async (_, {extra: api, signal}) => {
    const {data} = await api.get<ApiOffer[]>(ApiRoute.Favorites, {signal});
    return data.map(adaptOffer);
  },
  {
    condition: (_, {getState}) => {
      const {status, pending} = getState().favorites;
      return status !== RequestStatus.Loading && Object.keys(pending).length === 0;
    },
  },
);

export const changeFavorite = createAsyncThunk<Offer, FavoriteChange, FavoriteThunkConfig>(
  'favorites/change',
  async ({id, isFavorite, previewImage}, {extra: api, signal}) => {
    const status = isFavorite ? FavoriteStatus.Added : FavoriteStatus.Removed;
    const {data} = await api.post<ApiOfferDetails & {previewImage?: string}>(
      `${ApiRoute.Favorites}/${encodeURIComponent(id)}/${status}`,
      undefined,
      {signal},
    );
    return {...adaptOffer(data), previewImage: data.previewImage ?? previewImage};
  },
  {
    condition: ({id}, {getState}) => {
      const {auth, favorites} = getState();
      return auth.authorizationStatus === AuthorizationStatus.Auth
        && favorites.status === RequestStatus.Ready
        && !favorites.pending[id];
    },
  },
);
