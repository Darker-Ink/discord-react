import type { Status } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleErrorIcon, HiddenVisually, Tooltip, useStatusName } from 'discord-mana';
import styles from './StatusLabel.module.css';

export const StatusLabel = ({ status }: { status: Status }) => {
  const getStatusName = useStatusName();
  const isHidden = status === 'invisible' || status === 'offline';

  return (
    <div className={styles.label}>
      <HiddenVisually>{intl.string(t.CUSTOM_STATUS_ACTION_SHEET_YOUR_STATUS_HEADER)}:</HiddenVisually>
      {getStatusName(status)}

      {isHidden && (
        <Tooltip text={intl.string(t.CUSTOM_STATUS_INVISIBLE_STATUS_CAUTION)}>
          <CircleErrorIcon
            size="xs"
            color="var(--status-warning)"
            aria-label={intl.string(t.CUSTOM_STATUS_INVISIBLE_STATUS_CAUTION)}
          />
        </Tooltip>
      )}
    </div>
  );
};
