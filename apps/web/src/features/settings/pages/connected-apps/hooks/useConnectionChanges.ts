import type { ConnectedAccount, ConnectionChanges } from '@discord/core';
import { useEffect, useRef, useState } from 'react';
import { connectService } from '@/features/account';
import { client } from '@/shared/lib/client';

/** The switches of a connection. They change right away, and go back when it couldn't be saved. */
export const useConnectionChanges = (account: ConnectedAccount) => {
  const { type, id } = account;
  const [known, setKnown] = useState(account);
  const [changes, setChanges] = useState<ConnectionChanges>({});

  /** What gets turned on once the account is verified. */
  const waiting = useRef<ConnectionChanges>(null);

  const save = async (next: ConnectionChanges) => {
    setChanges((current) => ({ ...current, ...next }));

    try {
      await client.connections.update(type, id, next);
    } catch {
      setChanges({});
    }
  };

  if (known !== account) {
    setKnown(account);
    setChanges({});
  }

  useEffect(() => {
    if (!account.verified || !waiting.current) {
      return;
    }

    const verifiedChanges = waiting.current;

    waiting.current = null;
    void client.connections.update(account.type, account.id, verifiedChanges).catch(() => undefined);
  }, [account]);

  /** The service has to confirm an account before it can be on the profile. */
  const show = (next: ConnectionChanges) => {
    if (account.verified || Object.values(next).includes(false)) {
      return save(next);
    }

    waiting.current = { ...waiting.current, ...next };

    return connectService(type);
  };

  return {
    isVisible: changes.visibility ?? account.visibility === 1,
    hasVisibleDetails: changes.metadata_visibility ?? account.metadata_visibility === 1,
    syncsFriends: changes.friend_sync ?? account.friend_sync,
    showsActivity: changes.show_activity ?? account.show_activity,
    save,
    show,
  };
};
