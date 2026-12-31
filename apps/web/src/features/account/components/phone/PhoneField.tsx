import { useRef } from 'react';
import { SearchableSelect, TextInput } from 'discord-mana';
import { dialCodes, getDefaultDialCode, type DialCode } from '@/features/account/lib/dialCodes';
import styles from './PhoneField.module.css';

export interface PhoneNumber {
  dialCode: DialCode;
  number: string;
}

export const createPhoneNumber = (): PhoneNumber => ({ dialCode: getDefaultDialCode(), number: '' });

/** Like +15551234567. */
export const formatPhoneNumber = ({ dialCode, number }: PhoneNumber) => {
  return `${dialCode.code}${number}`.replace(/[^\d+]/g, '');
};

const OPTIONS = dialCodes.map(({ id, name, flag }) => ({ id, value: id, label: name, leading: flag }));

interface PhoneFieldProps {
  value: PhoneNumber;
  onChange: (value: PhoneNumber) => void;
  error?: string;
  disabled?: boolean;
}

/** A country next to the rest of the number. */
export const PhoneField = ({ value, onChange, error, disabled }: PhoneFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const selectCountry = (id: unknown) => {
    const dialCode = dialCodes.find((other) => other.id === id);

    if (dialCode) {
      onChange({ ...value, dialCode });
      inputRef.current?.focus();
    }
  };

  return (
    <div className={styles.field}>
      <SearchableSelect
        label="Country Code"
        selectionMode="single"
        options={OPTIONS}
        value={value.dialCode.id}
        disabled={disabled}
        onSelectionChange={selectCountry}
      />

      <TextInput
        label="Phone Number"
        type="tel"
        autoComplete="tel-national"
        autoFocus
        inputRef={inputRef}
        leading={value.dialCode.code}
        value={value.number}
        error={error}
        disabled={disabled}
        onChange={(number) => onChange({ ...value, number })}
      />
    </div>
  );
};
