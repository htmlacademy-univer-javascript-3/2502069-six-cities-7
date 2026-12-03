export enum AppRoute {
  Main = '/',
  Login = '/login',
  Favorites = '/favorites',
  Offer = '/offer/:id',
}

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export const Amsterdam = {
  name: 'Amsterdam',
  location: {latitude: 52.375955, longitude: 4.896203},
  zoom: 12,
};
