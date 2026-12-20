import userEvent from '@testing-library/user-event';
import {render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import MockAdapter from 'axios-mock-adapter';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import App from '../components/app/app';
import {CITIES} from '../const';
import {api, store} from '../store';
import {changeCity, setSessionError, setUser} from '../store/action';
import {fetchOffers} from '../store/api-action';
import {fetchFavorites} from '../store/favorite-action';
import {apiDetails, apiOffer, apiReview, offer, user} from './fixtures';

vi.mock('../services/token', () => ({getToken: () => null, saveToken: vi.fn(), dropToken: vi.fn()}));

const mock = new MockAdapter(api);

function renderRoute(path: string) {
  window.history.replaceState({}, '', path);
  render(<Provider store={store}><App /></Provider>);
}

beforeEach(() => {
  mock.reset();
  store.dispatch(setUser(null));
  store.dispatch(changeCity('Paris'));
  store.dispatch(fetchOffers.pending('offers'));
  store.dispatch(fetchOffers.fulfilled([], 'offers'));
});

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

it('renders the main page at the root route', () => {
  renderRoute('/');
  expect(screen.getByRole('heading', {name: 'Cities'})).toBeInTheDocument();
});

it('shows a session failure without hiding navigation', () => {
  store.dispatch(setSessionError());
  renderRoute('/');
  expect(screen.getByRole('alert')).toHaveTextContent('Could not verify your session');
  expect(screen.getByRole('link', {name: 'Sign in'})).toHaveAttribute('href', '/login');
});

it('preserves the header on an offer loading error', async () => {
  mock.onGet('/offers/room-1').reply(503);
  renderRoute('/offer/room-1');
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load this offer');
  expect(screen.getByRole('link', {name: 'Sign in'})).toBeInTheDocument();
});

it('uses the singular form when the city has a single listing', () => {
  store.dispatch(fetchOffers.fulfilled([offer], 'offers'));
  renderRoute('/');
  expect(screen.getByText('1 place to stay in Paris')).toBeInTheDocument();
});

it('renders the sign-in form for a guest', () => {
  renderRoute('/login');
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
  expect(screen.getByRole('link', {name: 'Sign in'})).toHaveAttribute('href', '/login');
});

it.each(CITIES)('can suggest %s and keeps the suggestion after a validation error', async (city) => {
  const visitor = userEvent.setup();
  const random = vi.spyOn(Math, 'random').mockReturnValue((CITIES.indexOf(city) + 0.5) / CITIES.length);
  renderRoute('/login');
  expect(screen.getByRole('link', {name: city})).toBeInTheDocument();
  random.mockReturnValue(city === 'Paris' ? 0.99 : 0);
  await visitor.type(screen.getByLabelText('E-mail'), user.email);
  await visitor.type(screen.getByLabelText('Password'), 'abc');
  await visitor.click(screen.getByRole('button', {name: 'Sign in'}));
  expect(screen.getByRole('alert')).toBeInTheDocument();
  await visitor.click(screen.getByRole('link', {name: city}));
  expect(screen.getByRole('link', {name: city})).toHaveAttribute('aria-current', 'true');
});

it('redirects an authenticated visitor from sign-in to the main page', () => {
  store.dispatch(setUser(user));
  renderRoute('/login');
  expect(window.location.pathname).toBe('/');
  expect(screen.getByRole('heading', {name: 'Cities'})).toBeInTheDocument();
});

it('redirects a guest from favorites to sign-in', () => {
  renderRoute('/favorites');
  expect(window.location.pathname).toBe('/login');
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
});

it('refreshes saved offers from the server when opening favorites', async () => {
  store.dispatch(setUser(user));
  store.dispatch(fetchFavorites.pending('favorites'));
  store.dispatch(fetchFavorites.fulfilled([offer], 'favorites'));
  mock.onGet('/favorite').reply(200, []);
  renderRoute('/favorites');
  expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
});

it('loads the offer matching the route parameter', async () => {
  mock.onGet('/offers/room-1').reply(200, apiDetails);
  mock.onGet('/offers/room-1/nearby').reply(200, []);
  mock.onGet('/comments/room-1').reply(200, []);
  renderRoute('/offer/room-1');
  expect(await screen.findByRole('heading', {name: apiDetails.title})).toBeInTheDocument();
  expect(screen.queryByLabelText('Your review')).not.toBeInTheDocument();
});

it('shows 404 for an unknown offer', async () => {
  mock.onGet('/offers/missing').reply(404);
  renderRoute('/offer/missing');
  expect(await screen.findByRole('heading', {name: '404 Not Found'})).toBeInTheDocument();
});

it('keeps the profile and logout controls on a missing page', () => {
  store.dispatch(setUser(user));
  renderRoute('/unknown');
  expect(screen.getByRole('link', {name: /alex@example.com/})).toHaveAttribute('href', '/favorites');
  expect(screen.getByRole('button', {name: 'Sign out'})).toBeEnabled();
});

it('shows 404 for an unknown route', () => {
  renderRoute('/unknown');
  expect(screen.getByRole('heading', {name: '404 Not Found'})).toBeInTheDocument();
});

it('switches cities and sorts the displayed cards by price', async () => {
  const visitor = userEvent.setup();
  const cheaper = {...offer, id: 'room-2', title: 'Studio', price: 60};
  store.dispatch(fetchOffers.fulfilled([offer, cheaper], 'offers'));
  renderRoute('/');
  await visitor.click(screen.getByRole('link', {name: 'Amsterdam'}));
  expect(screen.getByText(/at the moment in Amsterdam/)).toBeInTheDocument();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  await visitor.click(screen.getByRole('link', {name: 'Paris'}));
  expect(screen.getAllByRole('article')[0]).toHaveTextContent(offer.title);
  await visitor.click(screen.getByRole('button', {name: 'Popular'}));
  await visitor.click(screen.getByRole('button', {name: 'Price: low to high'}));
  expect(screen.getAllByRole('article')[0]).toHaveTextContent(cheaper.title);
  expect(screen.getByRole('button', {name: 'Price: low to high'})).toHaveAttribute('aria-expanded', 'false');
});

it('highlights a map pin while hovering a card and opens its details', async () => {
  const visitor = userEvent.setup();
  store.dispatch(fetchOffers.fulfilled([offer], 'offers'));
  mock.onGet('/offers/room-1').reply(200, apiDetails);
  mock.onGet('/offers/room-1/nearby').reply(200, []);
  mock.onGet('/comments/room-1').reply(200, []);
  renderRoute('/');
  const card = screen.getByRole('article');
  const map = within(screen.getByLabelText('Map of rental offers'));
  await visitor.hover(card);
  expect(map.getByAltText(offer.title)).toHaveAttribute('src', '/img/pin-active.svg');
  await visitor.unhover(card);
  expect(map.getByAltText(offer.title)).toHaveAttribute('src', '/img/pin.svg');
  await visitor.click(within(card).getByText(offer.title));
  expect(await screen.findByRole('heading', {name: offer.title, level: 1})).toBeInTheDocument();
  expect(window.location.pathname).toBe('/offer/room-1');
});

it('retries failed offers and returns from a missing page', async () => {
  const visitor = userEvent.setup();
  store.dispatch(fetchOffers.rejected(null, 'offers'));
  mock.onGet('/offers').reply(200, [apiOffer]);
  renderRoute('/unknown');
  await visitor.click(screen.getByRole('link', {name: 'Go to main page'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Could not load offers');
  expect(screen.getByRole('link', {name: 'Sign in'})).toBeInTheDocument();
  await visitor.click(screen.getByRole('button', {name: 'Try again'}));
  expect(await screen.findByRole('article')).toHaveTextContent(offer.title);
});

it('sends a guest to login from a bookmark', async () => {
  const visitor = userEvent.setup();
  store.dispatch(fetchOffers.fulfilled([offer], 'offers'));
  renderRoute('/');
  await visitor.click(screen.getByRole('button', {name: 'To bookmarks'}));
  expect(window.location.pathname).toBe('/login');
  expect(mock.history.post).toHaveLength(0);
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
});

it('validates credentials, signs in and signs out through the header', async () => {
  const visitor = userEvent.setup();
  mock.onPost('/login').reply(200, {...user, token: 'token'});
  mock.onGet('/favorite').reply(200, []);
  mock.onGet('/offers').reply(200, []);
  mock.onDelete('/logout').reply(204);
  renderRoute('/');
  await visitor.click(screen.getByRole('link', {name: 'Sign in'}));
  await visitor.type(screen.getByLabelText('E-mail'), user.email);
  const password = screen.getByLabelText('Password');
  await visitor.type(password, 'abc');
  const submit = screen.getByRole('button', {name: 'Sign in'});
  await visitor.click(submit);
  expect(screen.getByRole('alert')).toHaveTextContent('one letter and one digit');
  expect(mock.history.post).toHaveLength(0);
  await visitor.type(password, '1');
  await visitor.click(submit);
  expect(await screen.findByText(user.email)).toBeInTheDocument();
  expect(JSON.parse(String(mock.history.post[0].data))).toEqual({email: user.email, password: 'abc1'});
  await visitor.click(screen.getByRole('button', {name: 'Sign out'}));
  expect(await screen.findByRole('link', {name: 'Sign in'})).toBeInTheDocument();
  expect(mock.history.delete).toHaveLength(1);
});

it('adds a bookmark, follows the profile link and removes the last saved card', async () => {
  const visitor = userEvent.setup();
  store.dispatch(setUser(user));
  store.dispatch(fetchFavorites.pending('favorites'));
  store.dispatch(fetchFavorites.fulfilled([], 'favorites'));
  store.dispatch(fetchOffers.fulfilled([{...offer, isFavorite: false}], 'offers'));
  mock.onGet('/favorite').reply(200, [apiOffer]);
  mock.onPost('/favorite/room-1/1').reply(200, apiDetails);
  mock.onPost('/favorite/room-1/0').reply(200, {...apiDetails, isFavorite: false});
  renderRoute('/');
  await visitor.click(screen.getByRole('button', {name: 'To bookmarks'}));
  await visitor.click(await screen.findByRole('link', {name: /alex@example.com 1/}));
  expect(await screen.findByRole('article')).toHaveTextContent(offer.title);
  expect(screen.getByText('Paris')).toBeInTheDocument();
  await visitor.click(screen.getByRole('button', {name: 'In bookmarks'}));
  expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
  expect(screen.getByRole('link', {name: /alex@example.com 0/})).toBeInTheDocument();
});

it('retries loading favorites after a failed request', async () => {
  const visitor = userEvent.setup();
  store.dispatch(setUser(user));
  mock.onGet('/favorite').replyOnce(503);
  mock.onGet('/favorite').reply(200, [apiOffer]);
  renderRoute('/favorites');
  await visitor.click(await screen.findByRole('button', {name: 'Try again'}));
  expect(await screen.findByRole('article')).toHaveTextContent(offer.title);
});

it.each([true, false])('keeps the requested bookmark action while loading a direct offer (saved: %s)', async (isFavorite) => {
  const visitor = userEvent.setup();
  store.dispatch(setUser(user));
  store.dispatch(fetchOffers.pending('catalog'));
  mock.onGet('/offers/room-1').reply(200, {...apiDetails, isFavorite});
  mock.onGet('/offers/room-1/nearby').reply(200, []);
  mock.onGet('/comments/room-1').reply(200, []);
  mock.onGet('/favorite').reply(200, isFavorite ? [] : [apiOffer]);
  const endpoint = isFavorite ? '/favorite/room-1/0' : '/favorite/room-1/1';
  mock.onPost(endpoint).reply(200, {...apiDetails, isFavorite: !isFavorite});
  renderRoute('/offer/room-1');
  const button = await screen.findByRole('button', {pressed: isFavorite});
  await visitor.click(button);
  expect(mock.history.post.map(({url}) => url)).toEqual([endpoint]);
  expect(button).toHaveAttribute('aria-pressed', String(!isFavorite));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('publishes a review and clears the form on the offer page', async () => {
  const visitor = userEvent.setup();
  const comment = 'A comfortable room with a beautiful view near the station.';
  store.dispatch(setUser(user));
  mock.onGet('/offers/room-1').reply(200, apiDetails);
  mock.onGet('/offers/room-1/nearby').reply(200, [{...apiOffer, id: 'room-2', title: 'Nearby room'}]);
  mock.onGet('/comments/room-1').reply(200, []);
  mock.onPost('/comments/room-1').reply(201, {...apiReview, comment});
  renderRoute('/offer/room-1');
  const input = await screen.findByLabelText('Your review');
  expect(screen.getByRole('article')).toHaveTextContent('Nearby room');
  await visitor.click(input);
  await visitor.paste(comment);
  const submit = screen.getByRole('button', {name: 'Submit'});
  expect(submit).toBeDisabled();
  const rating = screen.getByRole('radio', {name: 'good'});
  await visitor.click(rating);
  await visitor.click(submit);
  expect(await screen.findByText(comment, {selector: 'p'})).toBeInTheDocument();
  expect(JSON.parse(String(mock.history.post[0].data))).toEqual({comment, rating: 4});
  expect(input).toHaveValue('');
  expect(rating).not.toBeChecked();
});
