import {configureStore} from '@reduxjs/toolkit';
import {createApi} from '../services/api';
import {authReducer} from './auth-reducer';
import {favoritesReducer} from './favorites-reducer';
import {offersReducer} from './offers-reducer';

export const api = createApi();

export const store = configureStore({
  reducer: {auth: authReducer, offers: offersReducer, favorites: favoritesReducer},
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: {extraArgument: api},
  }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
