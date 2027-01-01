import { intl, type PlainMessage } from '@discord/i18n';
import { useId, type ReactNode } from 'react';
import { Checkbox, RadioGroup, SearchableSelect, Stack, Text } from 'discord-mana';
import type { CheckboxElement, ChoiceElement } from '@/features/users/lib/report/reportMenu';
import { COUNTRY_NAMES } from '@/shared/lib/countryNames';
import styles from './ReportFields.module.css';

interface ReportCheckboxesProps {
  element: CheckboxElement;
  checked: Record<string, string>;
  onChange: (checked: Record<string, string>) => void;
}

export const ReportCheckboxes = ({ element, checked, onChange }: ReportCheckboxesProps) => {
  const toggle = (value: string, label: string) => {
    const { [value]: current, ...others } = checked;

    onChange(current === undefined ? { ...checked, [value]: label } : others);
  };

  return (
    <Stack gap={16}>
      {element.data.map(([value, label, description]) => (
        <Checkbox
          key={value}
          checked={value in checked}
          label={label}
          description={description ?? undefined}
          onChange={() => toggle(value, label)}
        />
      ))}
    </Stack>
  );
};

interface ValueProps<Element> {
  element: Element;
  value?: string;
  onChange: (value: string) => void;
}

interface RequiredLabelProps {
  id: string;
  isRequired?: boolean;
  children: ReactNode;
}

const RequiredLabel = ({ id, isRequired, children }: RequiredLabelProps) => (
  <Text id={id} variant="body-md/medium" color="text-strong" className={styles.label}>
    {children}
    {isRequired && <span className={styles.required}>*</span>}
  </Text>
);

export const ReportOptions = ({ element, value, onChange }: ValueProps<ChoiceElement>) => {
  const labelId = useId();
  const { title, options } = element.data;

  return (
    <div>
      <RequiredLabel id={labelId} isRequired={element.should_submit_data}>
        {title}
      </RequiredLabel>

      <RadioGroup
        aria-labelledby={labelId}
        options={options.map((option) => ({ name: option.label, value: option.value }))}
        value={value}
        onChange={onChange}
      />
    </div>
  );
};

const getCountryName = (code: string) => {
  const name = COUNTRY_NAMES[code as keyof typeof COUNTRY_NAMES] as PlainMessage | undefined;

  return name && intl.string(name);
};

export const ReportCountry = ({ element, value, onChange }: ValueProps<ChoiceElement>) => {
  const { title, options } = element.data;

  return (
    <div className={styles.country}>
      <SearchableSelect
        label={title}
        required={element.should_submit_data}
        selectionMode="single"
        maxOptionsVisible={4}
        options={options
          .map(({ id, value: code, label }) => ({ id: id ?? code, value: code, label: getCountryName(code) ?? label }))
          .toSorted((first, second) => first.label.localeCompare(second.label))}
        value={value}
        onSelectionChange={(next?: string | null) => next && onChange(next)}
      />
    </div>
  );
};
