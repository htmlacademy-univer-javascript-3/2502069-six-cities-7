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
          <button className={offer.isFavorite ? 'place-card__bookmark-button place-card__bookmark-button--active button' : 'place-card__bookmark-button button'} type="button">
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">{offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
          </button>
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
