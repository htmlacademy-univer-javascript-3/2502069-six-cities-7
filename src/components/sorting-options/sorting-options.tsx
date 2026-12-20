import {memo, useId, useRef, useState, type FocusEvent, type KeyboardEvent} from 'react';
import {SortOrder} from '../../utils/sort-offers';
import './sorting-options.css';

type SortingOptionsProps = {
  value: SortOrder;
  onChange: (value: SortOrder) => void;
};

const SortingOptions = memo(({value, onChange}: SortingOptionsProps): JSX.Element => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionsId = useId();

  const handleMenuBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) {
      setIsOpen(false);
      buttonRef.current?.focus();
    }
  };

  const handleToggleClick = () => setIsOpen(!isOpen);
  const handleOptionClick = (option: SortOrder) => () => {
    onChange(option);
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div className="places__sorting" onBlur={handleMenuBlur} onKeyDown={handleMenuKeyDown}>
      <span className="places__sorting-caption">Sort by</span>
      <button
        className="places__sorting-type"
        type="button"
        ref={buttonRef}
        aria-expanded={isOpen}
        aria-controls={optionsId}
        onClick={handleToggleClick}
      >
        {value}
        <svg className="places__sorting-arrow" width="7" height="4" aria-hidden="true">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </button>
      <div
        className={isOpen ? 'places__options places__options--custom places__options--opened' : 'places__options places__options--custom'}
        id={optionsId}
        hidden={!isOpen}
      >
        {Object.values(SortOrder).map((option) => (
          <button
            key={option}
            className={option === value ? 'places__option places__option--active' : 'places__option'}
            type="button"
            aria-pressed={option === value}
            onClick={handleOptionClick(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
});

SortingOptions.displayName = 'SortingOptions';

export default SortingOptions;
