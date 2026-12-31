import { getErrorMessage } from '@discord-react/core';
import { Button } from 'discord-mana';
import { useState } from 'react';
import { client } from '@/shared/lib/client';
import { ChatBlocker } from './ChatBlocker';

export const BlockedUserNotice = ({ userId }: { userId: string }) => {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string>();

  const unblock = async () => {
    setIsBusy(true);
    setError(undefined);

    try {
      await client.relationships.remove(userId);
    } catch (reason) {
      setError(getErrorMessage(reason));
    }

    setIsBusy(false);
  };

  return (
    <ChatBlocker
      message="You cannot send messages to a user you have blocked."
      subtitle={error}
      action={<Button text="Unblock" variant="secondary" size="sm" loading={isBusy} onClick={() => void unblock()} />}
    />
  );
};
