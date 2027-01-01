import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useState } from 'react';
import { client } from '@/shared/lib/client';
import styles from './ConnectionDetails.module.css';

/** The service takes a moment after the answer. */
const DELAY = 2000;

interface RefreshButtonProps {
  account: ConnectedAccount;
  label: string;
}

/** Asks the service for the newest details. Only works once, as they don't change that often. */
export const RefreshButton = ({ account: { type, id }, label }: RefreshButtonProps) => {
  const [state, setState] = useState<'ready' | 'loading' | 'done'>('ready');

  const refresh = async () => {
    setState('loading');
    await client.connections.refresh(type, id).catch(() => undefined);
    setTimeout(() => setState('done'), DELAY);
  };

  return (
    <div className={styles.refresh}>
      <Button
        variant="secondary"
        size="sm"
        text={state === 'done' ? intl.string(t.DONE) : label}
        loading={state === 'loading'}
        disabled={state === 'done'}
        onClick={() => void refresh()}
      />
    </div>
  );
};
