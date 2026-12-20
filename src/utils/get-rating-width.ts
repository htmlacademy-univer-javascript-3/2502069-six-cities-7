const MAX_RATING = 5;
const FULL_WIDTH_PERCENT = 100;

export function getRatingWidth(rating: number): string {
  return `${Math.round(rating) * FULL_WIDTH_PERCENT / MAX_RATING}%`;
}
