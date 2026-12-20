import {createReducer} from '@reduxjs/toolkit';
import {AuthorizationStatus} from '../const';
import type {User} from '../types/user';
import {restoreSession, setSessionError, setUser} from './action';

type AuthState = {
  authorizationStatus: AuthorizationStatus;
  hasSessionError: boolean;
  user: User | null;
};

const initialState: AuthState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  hasSessionError: false,
  user: null,
};

export const authReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setSessionError, () => ({
      ...initialState,
      authorizationStatus: AuthorizationStatus.NoAuth,
      hasSessionError: true,
    }))
    .addCase(restoreSession, (_, {payload}) => ({
      user: payload,
      hasSessionError: false,
      authorizationStatus: AuthorizationStatus.Auth,
    }))
    .addCase(setUser, (state, {payload}) => {
      state.user = payload;
      state.hasSessionError = false;
      state.authorizationStatus = payload ? AuthorizationStatus.Auth : AuthorizationStatus.NoAuth;
    });
});
