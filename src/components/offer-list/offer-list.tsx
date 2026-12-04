import {useState} from 'react';
import type {Offer} from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OfferListProps = {
  offers: readonly Offer[];
  variant?: 'cities' | 'near-places';
};

function OfferList({offers, variant = 'cities'}: OfferListProps): JSX.Element {
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);

  const isCitiesList = variant === 'cities';
  const className = isCitiesList ? 'cities__places-list places__list tabs__content' : 'near-places__list places__list';

  return (
    <div className={className} data-active-offer-id={activeOfferId ?? undefined}>
      {offers.map((offer) => (
        <PlaceCard key={offer.id} offer={offer} variant={variant} onHover={isCitiesList ? setActiveOfferId : undefined} />
      ))}
    </div>
  );
}

export default OfferList;
