import {createAction} from '@reduxjs/toolkit';
import type {CityName} from '../const';
import type {User} from '../types/user';

export const changeCity = createAction<CityName>('offers/changeCity');

export const setSessionError = createAction('auth/setSessionError');

export const restoreSession = createAction<User>('auth/restoreSession');

export const setUser = createAction<User | null>('auth/setUser');
