import {waitFor} from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {fetchOfferDetails, postReview} from '../services/offer-details';
import {dropToken, saveToken} from '../services/token';
import {checkAuth, login, logout} from '../store/auth-action';
import {api, store} from '../store';
import {setUser} from '../store/action';
import {fetchOffers} from '../store/api-action';
import {changeFavorite, fetchFavorites} from '../store/favorite-action';
import {apiDetails, apiOffer, apiReview, listing, offer, review, user} from './fixtures';

vi.mock('../services/token', () => ({getToken: () => 'test-token', dropToken: vi.fn(), saveToken: vi.fn()}));

const mock = new MockAdapter(api);

beforeEach(() => {
  vi.clearAllMocks();
  mock.reset();
  store.dispatch(setUser(null));
});

afterEach(() => mock.resetHistory());

describe('session requests', () => {
  it('restores a session without losing favorites loaded before login', async () => {
    mock.onGet('/login').reply(200, user);
    mock.onGet('/offers').reply(200, [apiOffer]);
    await store.dispatch(fetchOffers());
    await store.dispatch(checkAuth());
    expect(mock.history.get[1].headers?.['X-Token']).toBe('test-token');
    expect(store.getState().auth.user).toEqual(user);
    await waitFor(() => expect(store.getState().favorites.items).toEqual([listing]));
    expect(mock.history.get.map(({url}) => url)).toEqual(['/offers', '/login']);
  });

  it('discards an expired token but keeps it after a network error', async () => {
    mock.onGet('/login').networkErrorOnce();
    mock.onGet('/login').reply(401);
    await store.dispatch(checkAuth());
    expect(store.getState().auth.hasSessionError).toBe(true);
    expect(dropToken).not.toHaveBeenCalled();
    await store.dispatch(checkAuth());
    expect(dropToken).toHaveBeenCalledTimes(1);
    expect(store.getState().auth.hasSessionError).toBe(false);
    expect(store.getState().auth.user).toBeNull();
  });

  it('saves the login token and clears the session on logout', async () => {
    mock.onPost('/login').reply(200, {...user, token: 'new-token'});
    mock.onGet('/favorite').reply(200, []);
    mock.onGet('/offers').reply(200, []);
    mock.onDelete('/logout').reply(204);
    await store.dispatch(login({email: user.email, password: 'abc1'}));
    expect(saveToken).toHaveBeenCalledWith('new-token');
    expect(store.getState().auth.user).toEqual(user);
    await waitFor(() => expect(store.getState().favorites.status).toBe('ready'));
    await store.dispatch(logout());
    await waitFor(() => expect(store.getState().offers.status).toBe('ready'));
    expect(dropToken).toHaveBeenCalledTimes(1);
    expect(store.getState().auth.user).toBeNull();
  });
});

describe('offer requests', () => {
  it('loads and adapts listings, and records a rejected request', async () => {
    mock.onGet('/offers').replyOnce(200, [apiOffer]);
    expect(await store.dispatch(fetchOffers()).unwrap()).toEqual([offer]);
    mock.onGet('/offers').reply(500);
    expect(fetchOffers.rejected.match(await store.dispatch(fetchOffers()))).toBe(true);
    expect(store.getState().offers.status).toBe('error');
  });

  it('loads the selected offer, nearby offers and reviews', async () => {
    mock.onGet('/offers/room-1').reply(200, apiDetails);
    mock.onGet('/offers/room-1/nearby').reply(200, [apiOffer, apiOffer, apiOffer, apiOffer]);
    mock.onGet('/comments/room-1').reply(200, [apiReview]);
    const details = await fetchOfferDetails(offer.id, new AbortController().signal);
    expect(details?.offer).toMatchObject({id: offer.id, city: 'Paris', type: 'Room'});
    expect(details?.nearbyOffers).toEqual([offer, offer, offer]);
    expect(details?.reviews).toEqual([{...review, author: user}]);
  });

  it('stops loading related data when the offer does not exist', async () => {
    mock.onGet('/offers/missing').reply(404);
    await expect(fetchOfferDetails('missing', new AbortController().signal)).resolves.toBeNull();
    expect(mock.history.get.map(({url}) => url)).toEqual(['/offers/missing']);
  });

  it('sends a review and adapts the server result', async () => {
    const draft = {comment: review.comment, rating: review.rating};
    mock.onPost('/comments/room-1', draft).replyOnce(201, apiReview);
    await expect(postReview(offer.id, draft)).resolves.toEqual({...review, author: user});
    mock.onPost('/comments/room-1').reply(400);
    await expect(postReview(offer.id, draft)).rejects.toMatchObject({response: {status: 400}});
  });
});

describe('favorite requests', () => {
  it('avoids duplicate loads and protects pending bookmark changes from a refresh', async () => {
    store.dispatch(setUser(user));
    mock.onGet('/favorite').reply(200, []);
    mock.onPost('/favorite/room-1/1').reply(201, apiDetails);
    const loading = store.dispatch(fetchFavorites()).unwrap();
    await expect(store.dispatch(fetchFavorites()).unwrap()).rejects.toMatchObject({name: 'ConditionError'});
    await loading;
    const change = {id: offer.id, previewImage: offer.previewImage, isFavorite: true};
    const saving = store.dispatch(changeFavorite(change)).unwrap();
    await expect(store.dispatch(fetchFavorites()).unwrap()).rejects.toMatchObject({name: 'ConditionError'});
    await saving;
    expect(mock.history.get).toHaveLength(1);
    expect(store.getState().favorites.items).toEqual([listing]);
  });

  it('fetches the list and uses the add and remove endpoints', async () => {
    store.dispatch(setUser(user));
    mock.onGet('/favorite').reply(200, []);
    mock.onPost('/favorite/room-1/1').reply(201, apiDetails);
    mock.onPost('/favorite/room-1/0').reply(200, {...apiDetails, isFavorite: false});
    await expect(store.dispatch(fetchFavorites()).unwrap()).resolves.toEqual([]);
    const change = {id: offer.id, previewImage: offer.previewImage, isFavorite: true};
    await expect(store.dispatch(changeFavorite(change)).unwrap()).resolves.toMatchObject(offer);
    await expect(store.dispatch(changeFavorite({...change, isFavorite: false})).unwrap()).resolves.toMatchObject({isFavorite: false});
    expect(store.getState().favorites.items).toEqual([]);
  });

  it('skips changes for guests and exposes request failures', async () => {
    const change = {id: offer.id, previewImage: offer.previewImage, isFavorite: true};
    await expect(store.dispatch(changeFavorite(change)).unwrap()).rejects.toMatchObject({name: 'ConditionError'});
    expect(mock.history.post).toHaveLength(0);

    store.dispatch(setUser(user));
    mock.onGet('/favorite').replyOnce(503);
    expect(fetchFavorites.rejected.match(await store.dispatch(fetchFavorites()))).toBe(true);
    mock.onGet('/favorite').reply(200, []);
    await store.dispatch(fetchFavorites()).unwrap();
    mock.onPost('/favorite/room-1/1').reply(500);
    expect(changeFavorite.rejected.match(await store.dispatch(changeFavorite(change)))).toBe(true);
    expect(store.getState().favorites.pending).toEqual({});
  });
});
