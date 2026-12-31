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
    <Tooltip text={isCopied ? 'Copied!' : 'Copy Username'} ariaHidden hideOnClick={false}>
      <Clickable
        className={styles.button}
        aria-label="Copy Username"
        onClick={copy}
        onMouseLeave={() => setCopied(false)}
      >
        <CopyIcon size="xs" color="currentColor" />
      </Clickable>
    </Tooltip>
  );
};
