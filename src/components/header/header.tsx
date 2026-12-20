import {Link, useMatch} from 'react-router-dom';
import {AppRoute} from '../../const';
import HeaderNav from '../header-nav/header-nav';

function Header(): JSX.Element {
  const isMain = useMatch(AppRoute.Main);
  const logo = <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />;

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            {isMain
              ? <span className="header__logo-link header__logo-link--active">{logo}</span>
              : <Link className="header__logo-link" to={AppRoute.Main}>{logo}</Link>}
          </div>
          <HeaderNav />
        </div>
      </div>
    </header>
  );
}

export default Header;
