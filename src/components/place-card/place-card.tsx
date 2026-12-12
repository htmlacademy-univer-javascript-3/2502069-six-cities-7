import BookmarkButton from '../bookmark-button/bookmark-button';
import {generatePath, Link} from 'react-router-dom';
import {AppRoute} from '../../const';
import type {Offer} from '../../types/offer';

type CardVariant = 'cities' | 'favorites' | 'near-places';

type PlaceCardProps = {
  offer: Offer;
  variant?: CardVariant;
  onHover?: (id: Offer['id'] | null) => void;
};

function PlaceCard({offer, variant = 'cities', onHover}: PlaceCardProps): JSX.Element {
  const offerPath = generatePath(AppRoute.Offer, {id: offer.id});
  const isCompact = variant === 'favorites';

  return (
    <article
      className={`${variant}__card place-card`}
      onMouseEnter={() => onHover?.(offer.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={`${variant}__image-wrapper place-card__image-wrapper`}>
        <Link to={offerPath}>
          <img className="place-card__image" src={offer.previewImage} width={isCompact ? 150 : 260} height={isCompact ? 110 : 200} alt={offer.title} />
        </Link>
      </div>
      <div className={isCompact ? 'favorites__card-info place-card__info' : 'place-card__info'}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <BookmarkButton id={offer.id} previewImage={offer.previewImage} variant="place-card" />
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{width: `${Math.round(offer.rating) * 20}%`}}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={offerPath}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">{offer.type}</p>
      </div>
    </article>
  );
}

export default PlaceCard;
