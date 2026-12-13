import { useLayoutEffect, useRef, useState } from 'react';
import { usePopup } from '../../hooks/usePopup';
import { Icon } from './Icon';
import styles from './FormControls.module.css';

const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
const minuteSteps = Array.from({ length: 12 }, (_, step) => String(step * 5).padStart(2, '0'));

type Props = {
  id: string;
  name: string;
  label: string;
  defaultValue?: string;
  disabled?: boolean;
};

/** 24-hour time picker that submits "HH:MM" through a hidden input. */
export function TimePicker({ id, name, label, defaultValue = '18:00', disabled }: Props) {
  const [value, setValue] = useState(defaultValue);
  const { containerRef, isOpen, setIsOpen } = usePopup();
  const popupRef = useRef<HTMLDivElement>(null);
  const [hour, minute] = value.split(':');
  const minutes = minuteSteps.includes(minute) ? minuteSteps : [...minuteSteps, minute].sort();

  // Scroll the selected hour and minute into the middle of their columns when the popup opens.
  useLayoutEffect(() => {
    if (!isOpen) return;
    popupRef.current?.querySelectorAll<HTMLElement>(`.${styles.timeColumn}`).forEach((column) => {
      const selected = column.querySelector<HTMLElement>(`.${styles.selected}`);
      if (selected) column.scrollTop = selected.offsetTop - (column.clientHeight - selected.offsetHeight) / 2;
    });
  }, [isOpen]);

  function renderColumn(items: string[], current: string, onPick: (item: string) => void, unit: string) {
    return (
      <div className={styles.timeColumn} role="listbox" aria-label={unit}>
        {items.map((item) => (
          <button
            key={item}
            type="button"
            role="option"
            aria-selected={item === current}
            className={`${styles.timeOption} ${item === current ? styles.selected : ''}`}
            onClick={() => onPick(item)}
          >
            {item}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={styles.control}>
      <label htmlFor={id}>{label}</label>
      <input type="hidden" name={name} value={value} />
      <button
        id={id}
        type="button"
        className={`${styles.trigger} ${isOpen ? styles.open : ''}`}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{value}</span>
        <Icon className={styles.triggerIcon} name="clock" width="16" height="16" />
      </button>
      {isOpen && (
        <div ref={popupRef} className={styles.timePopup}>
          {renderColumn(hours, hour, (nextHour) => setValue(`${nextHour}:${minute}`), 'Hours')}
          {renderColumn(
            minutes,
            minute,
            (nextMinute) => {
              setValue(`${hour}:${nextMinute}`);
              setIsOpen(false);
            },
            'Minutes',
          )}
        </div>
      )}
    </div>
  );
}
