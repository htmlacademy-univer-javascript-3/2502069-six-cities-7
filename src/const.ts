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

export const cities = ['Paris', 'Cologne', 'Brussels', 'Amsterdam', 'Hamburg', 'Dusseldorf'] as const;

export type CityName = typeof cities[number];

export const cityLocations: Record<CityName, typeof Amsterdam.location> = {
  Paris: {latitude: 48.8566, longitude: 2.3522},
  Cologne: {latitude: 50.9375, longitude: 6.9603},
  Brussels: {latitude: 50.8503, longitude: 4.3517},
  Amsterdam: Amsterdam.location,
  Hamburg: {latitude: 53.5511, longitude: 9.9937},
  Dusseldorf: {latitude: 51.2277, longitude: 6.7735},
};
