import { useState } from 'react';
import { usePopup } from '../../hooks/usePopup';
import { Icon } from './Icon';
import styles from './FormControls.module.css';

type Option = { value: string; label: string };

type Props = {
  id: string;
  name?: string;
  label?: string;
  options: Option[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  compact?: boolean;
  defaultValue?: string;
};

export function Dropdown(props: Props) {
  const {
    id,
    name,
    label,
    options,
    placeholder = 'Select an option',
    required,
    disabled,
    value,
    onChange,
    compact,
    defaultValue = '',
  } = props;
  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const { containerRef, isOpen, setIsOpen } = usePopup();
  const currentValue = value ?? selectedValue;
  const selectedOption = options.find((option) => option.value === currentValue);

  function selectOption(nextValue: string) {
    setSelectedValue(nextValue);
    onChange?.(nextValue);
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className={`${styles.control} ${compact ? styles.compact : ''}`}>
      {label && (
        <label htmlFor={id} className={required ? styles.required : ''}>
          {label}
        </label>
      )}
      <select
        hidden
        name={name}
        value={currentValue}
        required={required}
        disabled={disabled}
        data-field-label={label}
        onChange={(event) => selectOption(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        id={id}
        type="button"
        className={`${styles.trigger} ${isOpen ? styles.open : ''}`}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selectedOption?.label || placeholder}</span>
        <Icon name="chevronDown" width="16" height="16" />
      </button>
      {isOpen && (
        <div className={styles.options}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${styles.option} ${currentValue === option.value ? styles.selected : ''}`}
              onClick={() => selectOption(option.value)}
            >
              {option.label}
              {currentValue === option.value && <Icon name="check" width="16" height="16" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
