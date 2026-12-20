import {getRatingWidth} from '../../utils/get-rating-width';
import type {Review} from '../../types/review';

const dateFormatter = new Intl.DateTimeFormat('en', {month: 'long', year: 'numeric', timeZone: 'UTC'});

type ReviewItemProps = {
  review: Review;
};

function ReviewItem({review}: ReviewItemProps): JSX.Element {
  return (
    <li className="reviews__item">
      <div className="reviews__user user">
        <div className="reviews__avatar-wrapper user__avatar-wrapper">
          <img className="reviews__avatar user__avatar" src={review.author.avatarUrl} width="54" height="54" alt="" />
        </div>
        <span className="reviews__user-name">{review.author.name}</span>
      </div>
      <div className="reviews__info">
        <div className="reviews__rating rating">
          <div className="reviews__stars rating__stars">
            <span style={{width: getRatingWidth(review.rating)}}></span>
            <span className="visually-hidden">Rating: {review.rating} out of 5</span>
          </div>
        </div>
        <p className="reviews__text">{review.comment}</p>
        <time className="reviews__time" dateTime={review.date}>{dateFormatter.format(new Date(review.date))}</time>
      </div>
    </li>
  );
}

export default ReviewItem;
