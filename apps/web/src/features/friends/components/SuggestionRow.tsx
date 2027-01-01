import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, getPresenceStatus, StatusTypes, XSmallIcon } from 'discord-mana';
import type { Person } from '@/features/friends/lib/people';
import { addFriend } from '@/features/users';
import { openFullProfile } from '@/features/user-profile';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePresence } from '@/shared/hooks/usePresence';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import { PersonAction } from './PersonAction';
import { PersonInfo } from './PersonInfo';
import { PeopleListRow } from './PeopleListRow';
import styles from './SuggestionRow.module.css';

/** Someone the user may know from their contacts or connected accounts. */
export const SuggestionRow = ({ person }: { person: Person }) => {
  const { user } = person;
  const { status } = getPresenceStatus(usePresence(user.id));
  const name = getDisplayName(user);
  const reason = useClientStore('friendSuggestions', ({ suggestions }) => suggestions[user.id]?.reasons[0]?.name);

  const getLabel = (action: string) => {
    return intl.formatToPlainString(t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_SUGGESTION_FOR_NAME, {
      action,
      name,
    });
  };

  const accept = intl.string(t.FRIEND_REQUEST_ACCEPT);
  const ignore = intl.string(t.FRIEND_REQUEST_IGNORE);

  return (
    <PeopleListRow
      person={person}
      label={intl.formatToPlainString(t.FRIENDS_ROW_ACCESSIBILITY_LABEL_VIEW_SUGGESTION, { name })}
      onClick={() => openFullProfile(user)}
    >
      {(isHighlighted) => (
        <>
          <PersonInfo
            user={user}
            status={status === StatusTypes.OFFLINE ? StatusTypes.UNKNOWN : status}
            isHighlighted={isHighlighted}
            hasUsername={false}
          >
            {reason}
          </PersonInfo>

          <div className={styles.actions}>
            <PersonAction
              icon={CheckmarkLargeIcon}
              variant="accept"
              tooltip={accept}
              label={getLabel(accept)}
              isHighlighted={isHighlighted}
              onClick={() => void addFriend(user, { location: 'Friends', isSuggestion: true })}
            />

            <PersonAction
              icon={XSmallIcon}
              variant="deny"
              tooltip={ignore}
              label={getLabel(ignore)}
              isHighlighted={isHighlighted}
              onClick={() => void client.relationships.dismissSuggestion(user.id)}
            />
          </div>
        </>
      )}
    </PeopleListRow>
  );
};
