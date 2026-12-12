import {memo, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';
import {AppRoute, AuthorizationStatus} from '../../const';
import {changeFavorite, fetchFavorites} from '../../store/favorite-action';
import type {AppDispatch, RootState} from '../../store';
import {selectFavoriteIds} from '../../store/selectors';

type BookmarkButtonProps = {
  id: string;
  previewImage: string;
  variant: 'offer' | 'place-card';
};

const BookmarkButton = memo(({id, previewImage, variant}: BookmarkButtonProps): JSX.Element => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authorizationStatus = useSelector((state: RootState) => state.auth.authorizationStatus);
  const favoritesStatus = useSelector((state: RootState) => state.favorites.status);
  const isPending = useSelector((state: RootState) => Boolean(state.favorites.pending[id]));
  const isFavorite = useSelector((state: RootState) => selectFavoriteIds(state).has(id));
  const [hasError, setHasError] = useState(false);

  const handleClick = async () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }

    setHasError(false);
    try {
      if (favoritesStatus !== 'ready') {
        const favorites = await dispatch(fetchFavorites()).unwrap();
        await dispatch(changeFavorite({id, previewImage, isFavorite: !favorites.some((offer) => offer.id === id)})).unwrap();
        return;
      }
      await dispatch(changeFavorite({id, previewImage, isFavorite: !isFavorite})).unwrap();
    } catch {
      setHasError(true);
    }
  };

  const buttonClassName = `${variant}__bookmark-button`;
  const isOffer = variant === 'offer';

  return (
    <>
      <button
        className={isFavorite ? `${buttonClassName} ${buttonClassName}--active button` : `${buttonClassName} button`}
        type="button"
        aria-pressed={isFavorite}
        disabled={isPending || favoritesStatus === 'loading' || authorizationStatus === AuthorizationStatus.Unknown}
        onClick={() => {
          void handleClick();
        }}
      >
        <svg className={`${variant}__bookmark-icon`} width={isOffer ? 31 : 18} height={isOffer ? 33 : 19} aria-hidden="true">
          <use xlinkHref="#icon-bookmark"></use>
        </svg>
        <span className="visually-hidden">{isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {hasError && <span role="alert">Could not update bookmarks. Try again.</span>}
    </>
  );
});

BookmarkButton.displayName = 'BookmarkButton';

export default BookmarkButton;
