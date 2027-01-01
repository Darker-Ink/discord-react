import { intl, t } from '@discord-react/intl';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, IconButton, Tooltip } from 'discord-mana';
import styles from './ExpandButton.module.css';

interface ExpandButtonProps {
  lineCount: number;

  /** False when only the start of the file was loaded. */
  isWholeFile: boolean;

  isExpanded: boolean;
  onChange: (isExpanded: boolean) => void;
}

export const ExpandButton = ({ lineCount, isWholeFile, isExpanded, onChange }: ExpandButtonProps) => {
  const lines = intl.formatToPlainString(isWholeFile ? t.PREVIEW_NUM_LINES : t.PREVIEW_NUM_LINES_AT_LEAST, {
    lines: lineCount,
  });

  const label = `${intl.string(isExpanded ? t.COLLAPSE : t.EXPAND)} (${lines})`;

  return (
    <div className={styles.section}>
      <Tooltip text={label}>
        <IconButton
          icon={isExpanded ? ChevronSmallUpIcon : ChevronSmallDownIcon}
          size="md"
          variant="secondary"
          onClick={() => onChange(!isExpanded)}
          aria-label={label}
        />
      </Tooltip>
    </div>
  );
};
