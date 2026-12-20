import {useState, type FormEvent} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link, Navigate} from 'react-router-dom';
import Header from '../../components/header/header';
import {AppRoute, AuthorizationStatus, CITIES} from '../../const';
import type {AppDispatch, RootState} from '../../store';
import {changeCity} from '../../store/action';
import {login} from '../../store/auth-action';

function LoginPage(): JSX.Element {
  const [city] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);
  const dispatch = useDispatch<AppDispatch>();
  const status = useSelector((state: RootState) => state.auth.authorizationStatus);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleCityClick = () => dispatch(changeCity(city));

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || status !== AuthorizationStatus.NoAuth) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email')).trim();
    const password = String(formData.get('password'));
    if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
      setErrorMessage('Password must include at least one letter and one digit.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await dispatch(login({email, password}));
    } catch {
      setErrorMessage('Could not sign in. Check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Main} replace />;
  }

  const isDisabled = isSubmitting || status === AuthorizationStatus.Unknown;

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    void submitForm(event);
  };

  return (
    <div className="page page--gray page--login">
      <Header />

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={handleFormSubmit}>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-email">E-mail</label>
                <input className="login__input form__input" id="login-email" type="email" name="email" autoComplete="email" disabled={isDisabled} placeholder="Email" required />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-password">Password</label>
                <input className="login__input form__input" id="login-password" type="password" name="password" autoComplete="current-password" disabled={isDisabled} placeholder="Password" required />
              </div>
              {errorMessage && <p role="alert">{errorMessage}</p>}
              <button className="login__submit form__submit button" type="submit" disabled={isDisabled}>Sign in</button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={AppRoute.Main} onClick={handleCityClick}>
                <span>{city}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
