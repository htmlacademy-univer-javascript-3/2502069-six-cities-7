import {ApiRoute} from '../const';
import {createAsyncThunk} from '@reduxjs/toolkit';
import type {AxiosInstance} from 'axios';
import {adaptOffer, type ApiOffer} from '../services/offer-adapter';
import type {Offer} from '../types/offer';

export const fetchOffers = createAsyncThunk<Offer[], void, {extra: AxiosInstance}>(
  'offers/fetchOffers',
  async (_, {extra: api, signal}) => {
    const {data} = await api.get<ApiOffer[]>(ApiRoute.Offers, {signal});
    return data.map(adaptOffer);
  },
);
