import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { wait } from '@discord/core';
import { Clickable, LoadingDots, RefreshIcon } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import styles from './InfoPage.module.css';

/** It's busy for at least this long, so that it can be seen. */
const MIN_BUSY_TIME = 1000;

export const RefreshButton = ({ onRefresh }: { onRefresh: () => Promise<unknown> }) => {
  const [isBusy, setIsBusy] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  const refresh = async () => {
    setIsBusy(true);
    await Promise.allSettled([onRefresh(), wait(MIN_BUSY_TIME)]);

    if (isMounted.current) {
      setIsBusy(false);
    }
  };

  return (
    <Clickable
      className={clsx(styles.refresh, isBusy && styles.busy)}
      aria-label={intl.string(t.REFRESH)}
      aria-disabled={isBusy}
      onClick={isBusy ? undefined : () => void refresh()}
    >
      {isBusy ? (
        <div className={styles.dots}>
          <LoadingDots themed dotRadius={2} />
        </div>
      ) : (
        <RefreshIcon size="xs" color="currentColor" />
      )}
    </Clickable>
  );
};
