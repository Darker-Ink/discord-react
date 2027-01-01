import { intl, t } from '@discord/i18n';
import { SearchableSelect } from 'discord-mana';
import styles from './AutoArchiveSelect.module.css';

const HOUR = 60;
const DAY = 24 * HOUR;

interface AutoArchiveSelectProps {
  helperText: string;

  /** In minutes. */
  value: number;

  onChange: (value: number) => void;
  disabled: boolean;
}

/** When threads leave the channel list. */
export const AutoArchiveSelect = ({ helperText, value, onChange, disabled }: AutoArchiveSelectProps) => (
  <div className={styles.select}>
    <SearchableSelect
      selectionMode="single"
      label={intl.string(t.FORM_THREAD_AUTO_ARCHIVE_SECTION_LABEL)}
      helperText={helperText}
      disabled={disabled}
      options={[
        { id: '1hour', label: intl.string(t.AUTO_ARCHIVE_DURATION_1_HOUR), value: HOUR },
        { id: '24hours', label: intl.string(t.AUTO_ARCHIVE_DURATION_24_HOURS), value: DAY },
        { id: '3days', label: intl.string(t.AUTO_ARCHIVE_DURATION_3_DAYS), value: 3 * DAY },
        { id: '1week', label: intl.string(t.AUTO_ARCHIVE_DURATION_1_WEEK), value: 7 * DAY },
      ]}
      value={value}
      onSelectionChange={(next: number | null | undefined) => next && onChange(next)}
    />
  </div>
);
