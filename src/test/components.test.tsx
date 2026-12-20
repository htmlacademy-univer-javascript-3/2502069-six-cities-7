import userEvent from '@testing-library/user-event';
import {act, render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router-dom';
import {expect, it, vi} from 'vitest';
import CityList from '../components/city-list/city-list';
import NoPlaces from '../components/no-places/no-places';
import OfferList from '../components/offer-list/offer-list';
import ReviewForm from '../components/review-form/review-form';
import ReviewList from '../components/review-list/review-list';
import SortingOptions from '../components/sorting-options/sorting-options';
import Spinner from '../components/spinner/spinner';
import {CITIES} from '../const';
import {store} from '../store';
import {setUser} from '../store/action';
import {fetchFavorites} from '../store/favorite-action';
import {SortOrder} from '../utils/sort-offers';
import {offer, review, user} from './fixtures';

it('marks the active city in the full city list', () => {
  render(<CityList cities={CITIES} activeCity="Amsterdam" onCityChange={vi.fn()} />);
  expect(screen.getAllByRole('link')).toHaveLength(CITIES.length);
  expect(screen.getByRole('link', {name: 'Amsterdam'})).toHaveAttribute('aria-current', 'true');
  expect(screen.getByRole('link', {name: 'Paris'})).not.toHaveAttribute('aria-current');
});

it('renders a selected sort option and a closed menu', () => {
  render(<SortingOptions value={SortOrder.Popular} onChange={vi.fn()} />);
  expect(screen.getByRole('button', {name: 'Popular'})).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('button', {name: 'Top rated first'})).not.toBeInTheDocument();
});

it('shows loading and empty-state messages', () => {
  render(<><Spinner /><NoPlaces city="Paris" /></>);
  expect(screen.getByRole('status')).toHaveTextContent('Loading offers');
  expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  expect(screen.getByText(/at the moment in Paris/)).toBeInTheDocument();
});

it('renders offer cards with details links and the saved state', () => {
  store.dispatch(setUser(user));
  store.dispatch(fetchFavorites.pending('favorites'));
  store.dispatch(fetchFavorites.fulfilled([offer], 'favorites'));
  render(<Provider store={store}><MemoryRouter><OfferList offers={[offer]} /></MemoryRouter></Provider>);
  const card = within(screen.getByRole('article'));
  expect(card.getByRole('heading', {name: offer.title})).toBeInTheDocument();
  expect(within(card.getByRole('heading')).getByRole('link')).toHaveAttribute('href', '/offer/room-1');
  expect(card.getByRole('button', {name: 'In bookmarks'})).toHaveAttribute('aria-pressed', 'true');
  expect(card.getByText('€90')).toBeInTheDocument();
});

it('shows the newest reviews first and displays the total', () => {
  const newer = {...review, id: 'review-2', comment: 'A new review.', date: '2025-04-01T00:00:00Z'};
  render(<ReviewList reviews={[review, newer]} />);
  expect(screen.getByRole('heading', {name: /Reviews.*2/})).toBeInTheDocument();
  const items = screen.getAllByRole('listitem');
  expect(items[0]).toHaveTextContent('A new review.');
  expect(items[1]).toHaveTextContent('March 2025');
});

it('renders an empty review form with submission disabled', () => {
  render(<ReviewForm onSubmit={vi.fn()} />);
  expect(screen.getByLabelText('Your review')).toHaveValue('');
  expect(screen.getAllByRole('radio')).toHaveLength(5);
  expect(screen.getByRole('button', {name: 'Submit'})).toBeDisabled();
});

it('closes the sorting menu on Escape and returns focus without sorting', async () => {
  const visitor = userEvent.setup();
  const onChange = vi.fn();
  render(<SortingOptions value={SortOrder.Popular} onChange={onChange} />);
  const toggle = screen.getByRole('button', {name: 'Popular'});
  await visitor.click(toggle);
  await visitor.tab();
  expect(screen.getByRole('button', {pressed: true})).toHaveFocus();
  await visitor.keyboard('{Escape}');
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();
});

it('requires a rating and 50 trimmed characters and preserves the review on failure', async () => {
  const visitor = userEvent.setup();
  const onSubmit = vi.fn().mockRejectedValueOnce(new Error('Offline'));
  render(<ReviewForm onSubmit={onSubmit} />);
  const input = screen.getByLabelText('Your review');
  const rating = screen.getByRole('radio', {name: 'good'});
  const submit = screen.getByRole('button', {name: 'Submit'});
  await visitor.click(input);
  await visitor.paste(` ${'a'.repeat(49)}`);
  await visitor.click(rating);
  expect(submit).toBeDisabled();
  await visitor.type(input, 'a');
  await visitor.click(submit);
  expect(onSubmit).toHaveBeenCalledWith({comment: 'a'.repeat(50), rating: 4});
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not send');
  expect(input).toHaveValue(` ${'a'.repeat(50)}`);
  expect(rating).toBeChecked();
  expect(submit).toBeEnabled();
});

it('allows exactly 300 characters and blocks longer reviews without deleting text', async () => {
  const visitor = userEvent.setup();
  render(<ReviewForm onSubmit={vi.fn()} />);
  const input = screen.getByLabelText('Your review');
  const submit = screen.getByRole('button', {name: 'Submit'});
  await visitor.click(screen.getByRole('radio', {name: 'perfect'}));
  await visitor.click(input);
  await visitor.paste('a'.repeat(300));
  expect(submit).toBeEnabled();
  await visitor.keyboard('b');
  expect(input).toHaveValue(`${'a'.repeat(300)}b`);
  expect(submit).toBeDisabled();
  expect(screen.getByRole('alert')).toHaveTextContent('300 characters');
  await visitor.keyboard('{Backspace}');
  expect(submit).toBeEnabled();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('shows only ten reviews while keeping the full count', () => {
  const reviews = Array.from({length: 11}, (_, index) => ({
    ...review, id: String(index), comment: `Review ${index}`, date: new Date(2025, 2, index + 1).toISOString(),
  }));
  render(<ReviewList reviews={reviews} />);
  expect(screen.getByRole('heading', {name: /Reviews.*11/})).toBeInTheDocument();
  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(10);
  expect(items[0]).toHaveTextContent('Review 10');
  expect(items[0]).toHaveTextContent(review.author.name);
  expect(items[0]).toHaveTextContent('Rating: 4 out of 5');
  expect(screen.queryByText('Review 0')).not.toBeInTheDocument();
});

it('blocks all review controls until the server responds', async () => {
  const visitor = userEvent.setup();
  let finishRequest: () => void;
  const request = new Promise<void>((resolve) => {
    finishRequest = resolve;
  });
  render(<ReviewForm onSubmit={() => request} />);
  const input = screen.getByLabelText('Your review');
  const ratings = screen.getAllByRole('radio');
  const submit = screen.getByRole('button', {name: 'Submit'});
  await visitor.click(screen.getByRole('radio', {name: 'perfect'}));
  await visitor.click(input);
  await visitor.paste('a'.repeat(50));
  await visitor.click(submit);
  expect(submit).toBeDisabled();
  expect(input).toBeDisabled();
  ratings.forEach((rating) => expect(rating).toBeDisabled());

  await act(async () => {
    finishRequest();
    await request;
  });
  expect(input).toBeEnabled();
  expect(input).toHaveValue('');
  ratings.forEach((rating) => expect(rating).toBeEnabled());
  expect(submit).toBeDisabled();
});
