import {memo, type MouseEvent} from 'react';
import type {CityName} from '../../const';

type CityListProps = {
  cities: readonly CityName[];
  activeCity: CityName;
  onCityChange: (city: CityName) => void;
};

const CityList = memo(({cities, activeCity, onCityChange}: CityListProps): JSX.Element => {
  const handleCityClick = (city: CityName) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onCityChange(city);
  };

  return (
    <section className="locations container">
      <ul className="locations__list tabs__list">
        {cities.map((city) => (
          <li className="locations__item" key={city}>
            <a
              className={city === activeCity ? 'locations__item-link tabs__item tabs__item--active' : 'locations__item-link tabs__item'}
              href="#"
              aria-current={city === activeCity ? 'true' : undefined}
              onClick={handleCityClick(city)}
            >
              <span>{city}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
});

CityList.displayName = 'CityList';

export default CityList;
