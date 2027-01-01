import { intl, t } from '@discord-react/intl';
import { Clickable, CopyIcon, Tooltip } from 'discord-mana';
import { useState } from 'react';
import styles from './CopyUsernameButton.module.css';

export const CopyUsernameButton = ({ username }: { username: string }) => {
  const [isCopied, setCopied] = useState(false);

  const copy = () => {
    void navigator.clipboard.writeText(username);
    setCopied(true);
  };

  return (
    <Tooltip text={intl.string(isCopied ? t.COPY_SUCCESS_1 : t.COPY_USERNAME)} ariaHidden hideOnClick={false}>
      <Clickable
        className={styles.button}
        aria-label={intl.string(t.COPY_USERNAME)}
        onClick={copy}
        onMouseLeave={() => setCopied(false)}
      >
        <CopyIcon size="xs" color="currentColor" />
      </Clickable>
    </Tooltip>
  );
};
