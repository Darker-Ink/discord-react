import { getErrorMessage } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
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
      message={intl.string(t.DM_VERIFICATION_TEXT_BLOCKED)}
      subtitle={error}
      action={
        <Button
          text={intl.string(t.UNBLOCK)}
          variant="secondary"
          size="sm"
          loading={isBusy}
          onClick={() => void unblock()}
        />
      }
    />
  );
};
