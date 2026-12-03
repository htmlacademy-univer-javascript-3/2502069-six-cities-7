import {useState} from 'react';
import type {Offer} from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OfferListProps = {
  offers: readonly Offer[];
};

function OfferList({offers}: OfferListProps): JSX.Element {
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);

  return (
    <div className="cities__places-list places__list tabs__content" data-active-offer-id={activeOfferId ?? undefined}>
      {offers.map((offer) => (
        <PlaceCard key={offer.id} offer={offer} onHover={setActiveOfferId} />
      ))}
    </div>
  );
}

export default OfferList;
