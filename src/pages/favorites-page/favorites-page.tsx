import {useDispatch, useSelector} from 'react-redux';
import Spinner from '../../components/spinner/spinner';
import {fetchFavorites} from '../../store/favorite-action';
import type {AppDispatch, RootState} from '../../store';
import HeaderNav from '../../components/header-nav/header-nav';
import {Link} from 'react-router-dom';
import {AppRoute} from '../../const';
import PlaceCard from '../../components/place-card/place-card';
import type {Offer} from '../../types/offer';

type FavoritesPageProps = {
  offers: readonly Offer[];
};

function FavoritesPage({offers}: FavoritesPageProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const status = useSelector((state: RootState) => state.favorites.status);
  const isEmpty = status === 'ready' && offers.length === 0;
  const offersByCity = new Map<string, Offer[]>();

  for (const offer of offers) {
    const cityOffers = offersByCity.get(offer.city) ?? [];
    cityOffers.push(offer);
    offersByCity.set(offer.city, cityOffers);
  }

  return (
    <div className={isEmpty ? 'page page--favorites-empty' : 'page'}>
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to={AppRoute.Main}>
                <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <HeaderNav />
          </div>
        </div>
      </header>

      <main className={isEmpty ? 'page__main page__main--favorites page__main--favorites-empty' : 'page__main page__main--favorites'}>
        <div className="page__favorites-container container">
          {status === 'error' && (
            <div role="alert">
              <p>Could not load bookmarks.</p>
              <button type="button" onClick={() => {
                void dispatch(fetchFavorites());
              }}
              >Try again
              </button>
            </div>
          )}
          {(status === 'idle' || status === 'loading') && <Spinner />}
          {isEmpty && (
            <section className="favorites favorites--empty">
              <h1 className="visually-hidden">Favorites (empty)</h1>
              <div className="favorites__status-wrapper">
                <b className="favorites__status">Nothing yet saved.</b>
                <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
              </div>
            </section>
          )}
          {status === 'ready' && !isEmpty && (
            <section className="favorites">
              <h1 className="favorites__title">Saved listing</h1>
              <ul className="favorites__list">
                {Array.from(offersByCity, ([city, cityOffers]) => (
                  <li className="favorites__locations-items" key={city}>
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <span className="locations__item-link">{city}</span>
                      </div>
                    </div>
                    <div className="favorites__places">
                      {cityOffers.map((offer) => <PlaceCard key={offer.id} offer={offer} variant="favorites" />)}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={AppRoute.Main}>
          <img className="footer__logo" src="/img/logo.svg" alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
