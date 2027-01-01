import { intl, t } from '@discord-react/intl';
import { Button } from 'discord-mana';
import { useState } from 'react';
import { acceptRequest } from '@/features/message-requests/lib/requestActions';
import { ReportSpamButton } from './ReportSpamButton';
import type { ActionsProps } from './RequestActions';
import styles from './SpamActions.module.css';

export const SpamActions = ({ channel, user, onAccept }: ActionsProps) => {
  const [isAccepting, setIsAccepting] = useState(false);

  const accept = async () => {
    setIsAccepting(true);

    if (await acceptRequest(channel.id, true)) {
      onAccept();
    } else {
      setIsAccepting(false);
    }
  };

  return (
    <div className={styles.actions}>
      <Button
        variant="secondary"
        size="sm"
        text={intl.string(t.MESSAGE_REQUESTS_SPAM_ACCEPT)}
        disabled={isAccepting}
        loading={isAccepting}
        onClick={() => void accept()}
      />

      <ReportSpamButton channel={channel} user={user} />
    </div>
  );
};
