import {memo} from 'react';
import type {Listing} from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type ListVariant = 'cities' | 'near-places';

type OfferListProps = {
  offers: readonly Listing[];
  onHover?: (id: Listing['id'] | null) => void;
  variant?: ListVariant;
};

const OfferList = memo(({offers, onHover, variant = 'cities'}: OfferListProps): JSX.Element => {
  const isCitiesList = variant === 'cities';
  const className = isCitiesList ? 'cities__places-list places__list tabs__content' : 'near-places__list places__list';

  return (
    <div className={className}>
      {offers.map((offer) => (
        <PlaceCard key={offer.id} offer={offer} variant={variant} onHover={onHover} />
      ))}
    </div>
  );
});

OfferList.displayName = 'OfferList';

export default OfferList;
