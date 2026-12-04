import type {Review} from '../types/review';

export const reviewsByOffer: Partial<Record<string, readonly Review[]>> = {
  '1': [
    {
      id: '1',
      author: {name: 'Max', avatarUrl: '/img/avatar-max.jpg'},
      rating: 4.2,
      comment: 'We enjoyed the view of the canal and found several good bakeries around the corner.',
      date: '2024-04-24',
    },
    {
      id: '2',
      author: {name: 'Angelina', avatarUrl: '/img/avatar-angelina.jpg'},
      rating: 5,
      comment: 'The kitchen had everything we needed, and the apartment was quiet in the evening.',
      date: '2024-06-08',
    },
  ],
  '2': [
    {
      id: '3',
      author: {name: 'Angelina', avatarUrl: '/img/avatar-angelina.jpg'},
      rating: 4,
      comment: 'The desk was convenient for work, and the market was just a short walk away.',
      date: '2024-05-17',
    },
  ],
};
