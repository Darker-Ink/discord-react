import { intl, t } from '@discord/i18n';
import { getPresenceStatus, StatusTypes } from 'discord-mana';
import type { ReactNode } from 'react';
import { getApplicationId, isIncoming, type Person } from '@/features/friends/lib/people';
import { openFullProfile } from '@/features/user-profile';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePresence } from '@/shared/hooks/usePresence';
import { getDisplayName } from '@/shared/lib/names';
import { PersonInfo } from './PersonInfo';
import { PeopleListRow, type PeopleListRowProps } from './PeopleListRow';
import { FriendRequestActions } from './FriendRequestActions';
import { RequestDetails } from './RequestDetails';

interface RequestRowProps extends Pick<PeopleListRowProps, 'isInModal'> {
  person: Person;

  /** In place of who it's from and what they wrote. */
  details?: ReactNode;
}

/** A friend request, from someone else or from the user. */
export const RequestRow = ({ person, details, isInModal }: RequestRowProps) => {
  const { user, relationship } = person;
  const applicationId = getApplicationId(person);
  const { status } = getPresenceStatus(usePresence(user.id));
  const application = useClientStore('widgetConfigs', ({ applications }) => applications[applicationId ?? '']);
  const name = relationship?.nickname ?? getDisplayName(user);

  const label = intl.formatToPlainString(
    isIncoming(person)
      ? t.FRIENDS_ROW_ACCESSIBILITY_LABEL_VIEW_PENDING
      : t.FRIENDS_ROW_ACCESSIBILITY_LABEL_VIEW_PENDING_OUTGOING,
    { name },
  );

  return (
    <PeopleListRow person={person} label={label} isInModal={isInModal} onClick={() => openFullProfile(user)}>
      {(isHighlighted) => (
        <>
          <PersonInfo
            user={user}
            // Who isn't a friend doesn't share whether they're online.
            status={status === StatusTypes.OFFLINE ? StatusTypes.UNKNOWN : status}
            isHighlighted={isHighlighted}
            hasUsername={false}
          >
            {details ?? <RequestDetails person={person} application={application} />}
          </PersonInfo>

          <FriendRequestActions
            person={person}
            name={name}
            applicationName={application?.name}
            isHighlighted={isHighlighted}
          />
        </>
      )}
    </PeopleListRow>
  );
};
