import NoPlaces from '../../components/no-places/no-places';
import Header from '../../components/header/header';
import {useCallback, useMemo, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {CITIES, CITY_LOCATIONS, MAP_ZOOM, RequestStatus} from '../../const';
import CityList from '../../components/city-list/city-list';
import SortingOptions from '../../components/sorting-options/sorting-options';
import {sortOffers, SortOrder} from '../../utils/sort-offers';
import type {Offer} from '../../types/offer';
import Map from '../../components/map/map';
import OfferList from '../../components/offer-list/offer-list';
import Spinner from '../../components/spinner/spinner';
import {fetchOffers} from '../../store/api-action';
import {changeCity} from '../../store/action';
import type {AppDispatch} from '../../store';
import {selectCity, selectCityOffers, selectOffersStatus} from '../../store/selectors';

function MainPage(): JSX.Element {
  const city = useSelector(selectCity);
  const status = useSelector(selectOffersStatus);
  const offers = useSelector(selectCityOffers);
  const dispatch = useDispatch<AppDispatch>();
  const [sortOrder, setSortOrder] = useState(SortOrder.Popular);
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);
  const sortedOffers = useMemo(() => sortOffers(offers, sortOrder), [offers, sortOrder]);

  const handleCityChange = useCallback((name: typeof city) => {
    setActiveOfferId(null);
    dispatch(changeCity(name));
  }, [dispatch]);

  const handleSortChange = useCallback((order: SortOrder) => {
    setActiveOfferId(null);
    setSortOrder(order);
  }, []);

  const handleRetryClick = () => {
    void dispatch(fetchOffers());
  };

  if (status === RequestStatus.Loading) {
    return <><Header /><Spinner /></>;
  }

  if (status === RequestStatus.Error) {
    return (
      <div className="page">
        <Header />
        <main className="container">
          <p role="alert">Could not load offers.</p>
          <button type="button" onClick={handleRetryClick}>Try again</button>
        </main>
      </div>
    );
  }

  return (
    <div className="page page--gray page--main">
      <Header />

      <main className={offers.length ? 'page__main page__main--index' : 'page__main page__main--index page__main--index-empty'}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <CityList cities={CITIES} activeCity={city} onCityChange={handleCityChange} />
        </div>
        <div className="cities">
          {offers.length > 0 ? (
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{offers.length} {offers.length === 1 ? 'place' : 'places'} to stay in {city}</b>
                <SortingOptions
                  value={sortOrder}
                  onChange={handleSortChange}
                />
                <OfferList offers={sortedOffers} onHover={setActiveOfferId} />
              </section>
              <div className="cities__right-section">
                <Map center={CITY_LOCATIONS[city]} zoom={MAP_ZOOM} offers={offers} activeOfferId={activeOfferId ?? undefined} />
              </div>
            </div>
          ) : (
            <NoPlaces city={city} />
          )}
        </div>
      </main>
    </div>
  );
}

export default MainPage;
