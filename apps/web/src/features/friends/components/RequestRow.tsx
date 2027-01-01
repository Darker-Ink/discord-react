import { intl, t } from '@discord-react/intl';
import { CheckmarkLargeIcon, getPresenceStatus, StatusTypes, Text, XSmallIcon } from 'discord-mana';
import { useState } from 'react';
import { isIncoming, type Person } from '@/features/friends/lib/people';
import { acceptRequest, removeRequest } from '@/features/friends/lib/requests';
import { openFullProfile } from '@/features/user-profile';
import { usePresence } from '@/shared/hooks/usePresence';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import { PersonAction } from './PersonAction';
import { PersonInfo } from './PersonInfo';
import { PeopleListRow } from './PeopleListRow';
import { RequestNote } from './RequestNote';
import styles from './RequestRow.module.css';

/** A friend request, from someone else or from the user. */
export const RequestRow = (person: Person) => {
  const { user, relationship } = person;
  const [isAccepting, setIsAccepting] = useState(false);
  const { status } = getPresenceStatus(usePresence(user.id));
  const name = relationship?.nickname ?? getDisplayName(user);
  const note = relationship?.note;
  const isReceived = isIncoming(person);

  const accept = intl.string(t.FRIEND_REQUEST_ACCEPT);
  const ignore = intl.string(t.FRIEND_REQUEST_IGNORE);
  const cancel = intl.string(t.FRIEND_REQUEST_CANCEL);

  const acceptPerson = async () => {
    setIsAccepting(true);
    await acceptRequest(user);
    setIsAccepting(false);
  };

  const rowLabel = isReceived
    ? intl.formatToPlainString(t.FRIENDS_ROW_ACCESSIBILITY_LABEL_VIEW_PENDING, { name })
    : intl.formatToPlainString(t.FRIENDS_ROW_ACCESSIBILITY_LABEL_VIEW_PENDING_OUTGOING, { name });

  const getReceivedLabel = (action: string) => {
    return intl.formatToPlainString(t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_INCOMING_REQUEST, { action, name });
  };

  return (
    <PeopleListRow user={user} label={rowLabel} onClick={() => openFullProfile(user)}>
      {(isHighlighted) => (
        <>
          <PersonInfo
            user={user}
            // Who isn't a friend doesn't share whether they're online.
            status={status === StatusTypes.OFFLINE ? StatusTypes.UNKNOWN : status}
            isHighlighted={isHighlighted}
            hasUsername={false}
          >
            {note ? (
              <RequestNote note={note} isHidden={isReceived} />
            ) : (
              <Text variant="body-sm/medium" color="text-subtle">
                {getUserTag(user)}
              </Text>
            )}
          </PersonInfo>

          <div className={styles.actions}>
            {isReceived ? (
              <>
                <PersonAction
                  icon={CheckmarkLargeIcon}
                  variant="accept"
                  tooltip={accept}
                  label={getReceivedLabel(accept)}
                  isHighlighted={isHighlighted}
                  isLoading={isAccepting}
                  onClick={() => void acceptPerson()}
                />

                <PersonAction
                  icon={XSmallIcon}
                  variant="deny"
                  tooltip={ignore}
                  label={getReceivedLabel(ignore)}
                  isHighlighted={isHighlighted}
                  onClick={() => void removeRequest(user.id)}
                />
              </>
            ) : (
              <PersonAction
                icon={XSmallIcon}
                variant="deny"
                tooltip={cancel}
                label={intl.formatToPlainString(t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_OUTGOING_REQUEST, {
                  action: cancel,
                  name,
                })}
                isHighlighted={isHighlighted}
                onClick={() => void removeRequest(user.id)}
              />
            )}
          </div>
        </>
      )}
    </PeopleListRow>
  );
};
