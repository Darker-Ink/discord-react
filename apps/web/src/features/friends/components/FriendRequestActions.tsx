import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, XSmallIcon } from 'discord-mana';
import { useState } from 'react';
import { isIncoming, type Person } from '@/features/friends/lib/people';
import { getRequestLabel } from '@/features/friends/lib/requestLabels';
import { acceptRequest, removeRequest } from '@/features/friends/lib/requests';
import { PersonAction } from './PersonAction';
import styles from './FriendRequestActions.module.css';

interface FriendRequestActionsProps {
  person: Person;
  name: string;

  /** The name of the game it was sent from. */
  applicationName?: string;

  isHighlighted: boolean;
}

/** The buttons to answer a request, or to take the user's own back. */
export const FriendRequestActions = ({ person, name, applicationName, isHighlighted }: FriendRequestActionsProps) => {
  const [isAccepting, setIsAccepting] = useState(false);
  const isReceived = isIncoming(person);

  const accept = intl.string(t.FRIEND_REQUEST_ACCEPT);
  const remove = intl.string(isReceived ? t.FRIEND_REQUEST_IGNORE : t.FRIEND_REQUEST_CANCEL);

  const acceptPerson = async () => {
    setIsAccepting(true);
    await acceptRequest(person);
    setIsAccepting(false);
  };

  return (
    <div className={styles.actions}>
      {isReceived && (
        <PersonAction
          icon={CheckmarkLargeIcon}
          variant="accept"
          tooltip={accept}
          label={getRequestLabel(person, accept, name, applicationName)}
          isHighlighted={isHighlighted}
          isLoading={isAccepting}
          onClick={() => void acceptPerson()}
        />
      )}

      <PersonAction
        icon={XSmallIcon}
        variant="deny"
        tooltip={remove}
        label={getRequestLabel(person, remove, name, applicationName)}
        isHighlighted={isHighlighted}
        onClick={() => void removeRequest(person)}
      />
    </div>
  );
};
