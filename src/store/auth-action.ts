import {isAxiosError} from 'axios';
import type {AxiosInstance} from 'axios';
import type {ThunkAction, Action} from '@reduxjs/toolkit';
import {dropToken, saveToken} from '../services/token';
import type {Credentials, User} from '../types/user';
import {fetchFavorites} from './favorite-action';
import {fetchOffers} from './api-action';
import {setUser} from './action';
import type {RootState} from './index';

type AuthThunk = ThunkAction<Promise<void>, RootState, AxiosInstance, Action>;
type AuthInfo = User & {token: string};

export const checkAuth = (): AuthThunk => async (dispatch, _getState, api) => {
  try {
    const {data} = await api.get<User>('/login');
    const {email, name, avatarUrl} = data;
    dispatch(setUser({email, name, avatarUrl}));
    void dispatch(fetchFavorites());
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      dropToken();
    }
    dispatch(setUser(null));
  }
};

export const login = (credentials: Credentials): AuthThunk => async (dispatch, _getState, api) => {
  const {data} = await api.post<AuthInfo>('/login', credentials);
  const {token, email, name, avatarUrl} = data;
  saveToken(token);
  dispatch(setUser({email, name, avatarUrl}));
  void dispatch(fetchFavorites());
  void dispatch(fetchOffers());
};

export const logout = (): AuthThunk => async (dispatch, _getState, api) => {
  try {
    await api.delete('/logout');
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 401) {
      throw error;
    }
  }

  dropToken();
  dispatch(setUser(null));
  void dispatch(fetchOffers());
};
