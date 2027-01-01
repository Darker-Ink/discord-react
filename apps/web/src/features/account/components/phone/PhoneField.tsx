import { useRef } from 'react';
import { intl, t } from '@discord/i18n';
import { SearchableSelect, TextInput } from 'discord-mana';
import { useCountries } from '@/shared/hooks/useCountries';
import { dialCodes, getDefaultDialCode, type DialCode } from '@/shared/lib/dialCodes';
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

interface PhoneFieldProps {
  value: PhoneNumber;
  onChange: (value: PhoneNumber) => void;
  error?: string;
  disabled?: boolean;
}

/** A country next to the rest of the number. */
export const PhoneField = ({ value, onChange, error, disabled }: PhoneFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const options = useCountries().map(({ id, name, flag }) => ({ id, value: id, label: name, leading: flag }));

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
        label={intl.string(t.COUNTRY_CODE)}
        selectionMode="single"
        options={options}
        value={value.dialCode.id}
        disabled={disabled}
        onSelectionChange={selectCountry}
      />

      <TextInput
        label={intl.string(t.PHONE_VERIFICATION_PHONE_LABEL)}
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
