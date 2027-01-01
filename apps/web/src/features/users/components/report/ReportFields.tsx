import { intl, t } from '@discord/i18n';
import { Checkbox, RadioGroup, SearchableSelect, Select, Stack, TextArea, TextInput } from 'discord-mana';
import { isValidText } from '@/features/users/lib/report/reportAnswers';
import type { CheckboxElement, ChoiceElement, FreeTextElement } from '@/features/users/lib/report/reportMenu';
import { ReportMarkdown } from './ReportMarkdown';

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

export const ReportChoice = ({ element, value = '', onChange }: ValueProps<ChoiceElement>) => {
  const { title, options } = element.data;
  const isRequired = element.should_submit_data;

  if (element.type === 'radio_group') {
    return (
      <RadioGroup
        label={title}
        required={isRequired}
        options={options.map((option) => ({ name: option.label, value: option.value }))}
        value={value}
        onChange={onChange}
      />
    );
  }

  const isCountry = element.type === 'country_select';
  const Picker = isCountry ? SearchableSelect : Select;
  const sorted = isCountry ? options.toSorted((a, b) => a.label.localeCompare(b.label)) : options;

  return (
    <Picker
      fullWidth
      label={title}
      required={isRequired}
      selectionMode="single"
      options={sorted.map((option) => ({ ...option, id: option.id ?? option.value }))}
      value={value}
      onSelectionChange={(next?: string | null) => next && onChange(next)}
    />
  );
};

export const ReportFreeText = ({ element, value = '', onChange }: ValueProps<FreeTextElement>) => {
  const { title, subtitle, description, placeholder, rows, character_limit } = element.data;

  const props = {
    label: title ?? undefined,
    description: description ?? undefined,
    helperText: subtitle ? <ReportMarkdown text={subtitle} /> : undefined,
    required: element.should_submit_data,
    maxLength: character_limit,
    placeholder,
    value,
    error: value && !isValidText(element, value) ? intl.string(t.IN_APP_REPORTING_FREE_TEXT_INPUT_ERROR) : undefined,
    onChange: (next: string) => onChange(next),
  };

  return rows === 1 ? <TextInput fullWidth {...props} /> : <TextArea rows={rows} {...props} />;
};
