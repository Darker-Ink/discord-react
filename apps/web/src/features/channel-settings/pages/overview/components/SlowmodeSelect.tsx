import { intl, t } from '@discord/i18n';
import { SearchableSelect } from 'discord-mana';
import { useState } from 'react';
import {
  formatSlowmode,
  getTypedSlowmodes,
  SLOWMODES,
} from '@/features/channel-settings/pages/overview/lib/slowmodeOptions';
import styles from './SlowmodeSelect.module.css';

interface SlowmodeSelectProps {
  label: string;
  helperText: string;

  /** In seconds. */
  value: number;

  onChange: (value: number) => void;
  disabled: boolean;
}

/** How long people wait between two messages. They can also type a time that's not in the list. */
export const SlowmodeSelect = ({ label, helperText, value, onChange, disabled }: SlowmodeSelectProps) => {
  const [typed, setTyped] = useState<number[] | null>(null);
  const choices = typed ?? SLOWMODES;
  const options = choices.includes(value) ? choices : [value, ...choices];

  return (
    <div className={styles.select}>
      <SearchableSelect
        selectionMode="single"
        label={label}
        helperText={helperText}
        disabled={disabled}
        value={value}
        options={options.map((seconds) => ({ id: String(seconds), label: formatSlowmode(seconds), value: seconds }))}
        placeholder={intl.string(t.FORM_LABEL_SLOWMODE_SEARCH_PLACEHOLDER)}
        onQueryChange={(event) => setTyped(getTypedSlowmodes(event.target.value))}
        onBlur={() => setTyped(null)}
        onSelectionChange={(next: number | null | undefined) => {
          if (typeof next === 'number') {
            onChange(next);
          }

          setTyped(null);
        }}
      />
    </div>
  );
};
