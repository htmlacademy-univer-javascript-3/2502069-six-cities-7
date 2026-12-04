import {createAction} from '@reduxjs/toolkit';
import type {CityName} from '../const';
import type {Offer} from '../types/offer';

export const changeCity = createAction<CityName>('offers/changeCity');
export const loadOffers = createAction<readonly Offer[]>('offers/loadOffers');
