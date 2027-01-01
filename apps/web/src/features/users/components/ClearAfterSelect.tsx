import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { PopoutSelect, useSingleSelect } from 'discord-mana';
import { CLEAR_AFTER_OPTIONS, describeExpiry, describeOption, type ClearAfter } from '@/features/users/lib/clearAfter';
import styles from './ClearAfterSelect.module.css';

interface ClearAfterSelectProps {
  value: ClearAfter;
  onChange: (option: ClearAfter) => void;
}

export const ClearAfterSelect = ({ value, onChange }: ClearAfterSelectProps) => {
  const select = useSingleSelect<ClearAfter | 'title'>({
    value,
    onChange: (next) => next !== 'title' && onChange(next),
  });

  const options = CLEAR_AFTER_OPTIONS.map((option) => ({ value: option, label: describeExpiry(option) }));

  return (
    <div className={styles.container}>
      <PopoutSelect
        {...select}
        aria-label={intl.formatToPlainString(t.CUSTOM_STATUS_CLEAR_AFTER_VALUE, { value: describeExpiry(value) })}
        variant="text-only"
        popoutWidth="auto"
        popoutPosition="right"
        maxVisibleItems={options.length + 1}
        closeOnSelect
        options={[{ value: 'title', label: intl.string(t.CUSTOM_STATUS_CLEAR_AFTER), disabled: true }, ...options]}
        optionClassName={styles.option}
        renderOptionLabel={({ value: option, label }) => (
          <span className={clsx(styles.label, option === 'title' && styles.title)}>
            {option === 'title' ? label : describeOption(option)}
          </span>
        )}
      />
    </div>
  );
};
