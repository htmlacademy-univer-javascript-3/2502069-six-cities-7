import {isAxiosError} from 'axios';
import type {AxiosInstance} from 'axios';
import type {ThunkAction, Action} from '@reduxjs/toolkit';
import {dropToken, saveToken} from '../services/token';
import type {Credentials, User} from '../types/user';
import {StatusCodes} from 'http-status-codes';
import {ApiRoute} from '../const';
import {fetchOffers} from './api-action';
import {restoreSession, setSessionError, setUser} from './action';
import type {RootState} from './index';

type AuthThunk = ThunkAction<Promise<void>, RootState, AxiosInstance, Action>;
type AuthInfo = User & {token: string};

export const checkAuth = (): AuthThunk => async (dispatch, _getState, api) => {
  try {
    const {data} = await api.get<User>(ApiRoute.Login);
    const {email, name, avatarUrl} = data;
    dispatch(restoreSession({email, name, avatarUrl}));
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED) {
      dropToken();
      dispatch(setUser(null));
    } else {
      dispatch(setSessionError());
    }
  }
};

export const login = (credentials: Credentials): AuthThunk => async (dispatch, _getState, api) => {
  const {data} = await api.post<AuthInfo>(ApiRoute.Login, credentials);
  const {token, email, name, avatarUrl} = data;
  saveToken(token);
  dispatch(setUser({email, name, avatarUrl}));

  void dispatch(fetchOffers());
};

export const logout = (): AuthThunk => async (dispatch, _getState, api) => {
  try {
    await api.delete(ApiRoute.Logout);
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== StatusCodes.UNAUTHORIZED) {
      throw error;
    }
  }

  dropToken();
  dispatch(setUser(null));
  void dispatch(fetchOffers());
};
