import { useEffect, useRef, useState } from 'react';
import { usePopup } from '../../hooks/usePopup';
import { formatDate, getCalendarDays, parseDate } from '../../utils/dates';
import { Dropdown } from './Dropdown';
import { Icon } from './Icon';
import styles from './FormControls.module.css';

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

type Props = {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
  defaultValue?: string;
};

export function DatePicker({ id, name, label, required, disabled, min, max, defaultValue = '' }: Props) {
  const [value, setValue] = useState(defaultValue);
  const [visibleMonth, setVisibleMonth] = useState(parseDate(defaultValue) || new Date());
  const [showMonthSelection, setShowMonthSelection] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { containerRef, isOpen, setIsOpen } = usePopup();

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const today = formatDate(new Date());
  const firstYear = Math.min(Number(min?.slice(0, 4) || 1900), year);
  const lastYear = Math.max(Number(max?.slice(0, 4) || new Date().getFullYear() + 20), year);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
    const yearValue = String(firstYear + index);
    return { value: yearValue, label: yearValue };
  });

  function isUnavailable(date: string) {
    return Boolean((min && date < min) || (max && date > max));
  }

  useEffect(() => {
    let message = '';
    if (value && !parseDate(value)) message = 'Enter a valid date in YYYY-MM-DD format.';
    else if (value && min && value < min) message = `Choose a date on or after ${min}.`;
    else if (value && max && value > max) message = `Choose a date on or before ${max}.`;
    inputRef.current?.setCustomValidity(message);
  }, [value, min, max]);

  function changeValue(nextValue: string) {
    setValue(nextValue);
    const date = parseDate(nextValue);
    if (date) setVisibleMonth(date);
  }

  function chooseDate(nextValue: string) {
    changeValue(nextValue);
    setIsOpen(false);
    setShowMonthSelection(false);
  }

  return (
    <div ref={containerRef} className={styles.control}>
      <label htmlFor={id} className={required ? styles.required : ''}>
        {label}
      </label>
      <div className={styles.dateField}>
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          placeholder="YYYY-MM-DD"
          autoComplete="bday"
          required={required}
          disabled={disabled}
          value={value}
          onChange={(event) => changeValue(event.target.value)}
          onClick={() => setIsOpen(true)}
        />
        <button
          type="button"
          className={styles.calendarToggle}
          title="Open calendar"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
        >
          <Icon name="calendar" width="16" height="16" />
        </button>
      </div>
      {isOpen && (
        <div className={styles.calendar}>
          <div className={styles.calendarHeader}>
            <button
              type="button"
              className={styles.monthTitle}
              onClick={() => setShowMonthSelection(!showMonthSelection)}
            >
              {monthNames[month]} {year}
              <Icon name="chevronDown" width="12" height="12" />
            </button>
            <button
              type="button"
              className={styles.monthArrow}
              title="Previous month"
              onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
            >
              <Icon name="chevronLeft" width="16" height="16" />
            </button>
            <button
              type="button"
              className={styles.monthArrow}
              title="Next month"
              onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
            >
              <Icon name="chevronRight" width="16" height="16" />
            </button>
          </div>
          {showMonthSelection && (
            <div className={styles.monthSelection}>
              <Dropdown
                id={`${id}-month`}
                compact
                options={monthNames.map((name, index) => ({ value: String(index), label: name }))}
                value={String(month)}
                onChange={(nextMonth) => setVisibleMonth(new Date(year, Number(nextMonth), 1))}
              />
              <Dropdown
                id={`${id}-year`}
                compact
                options={years}
                value={String(year)}
                onChange={(nextYear) => setVisibleMonth(new Date(Number(nextYear), month, 1))}
              />
            </div>
          )}
          <div className={styles.calendarGrid}>
            {weekdays.map((day) => (
              <span key={day} className={styles.weekday}>
                {day}
              </span>
            ))}
            {getCalendarDays(visibleMonth).map((date) => {
              const dateValue = formatDate(date);
              const isSelected = dateValue === value;
              const isOutsideMonth = date.getMonth() !== month;
              const isToday = dateValue === today;
              const classes = [
                styles.day,
                isSelected ? styles.selected : '',
                isOutsideMonth ? styles.outsideMonth : '',
                isToday ? styles.today : '',
              ].join(' ');

              return (
                <button
                  key={dateValue}
                  type="button"
                  className={classes}
                  title={dateValue}
                  disabled={isUnavailable(dateValue)}
                  onClick={() => chooseDate(dateValue)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
          <div className={styles.calendarFooter}>
            <button type="button" onClick={() => chooseDate('')}>
              Clear
            </button>
            <button type="button" disabled={isUnavailable(today)} onClick={() => chooseDate(today)}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
