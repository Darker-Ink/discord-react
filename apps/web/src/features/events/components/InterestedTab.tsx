import { intl, t } from '@discord-react/intl';
import type { ReactNode } from 'react';
import { GroupIcon, Heading, Spinner, Text } from 'discord-mana';
import { useInterestedUsers } from '@/features/events/hooks/useInterestedUsers';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { UserRow } from '@/shared/components/UserRow';
import type { Person } from '@/shared/lib/names';
import styles from './InterestedTab.module.css';

interface InterestedTabProps {
  event: ScheduledEvent;

  /** The ones already known, shown while the others load. */
  knownUsers?: Person[];
}

const Message = ({ children }: { children: ReactNode }) => (
  <div className={styles.message}>
    <div className={styles.icon}>
      <GroupIcon size="custom" width={40} height={40} color="currentColor" />
    </div>

    {children}
  </div>
);

export const InterestedTab = ({ event, knownUsers }: InterestedTabProps) => {
  const { users, isLoading, hasFailed } = useInterestedUsers(event, knownUsers);
  const hiddenCount = (event.user_count ?? 0) - users.length;

  if (users.length > 0) {
    return (
      <div className={styles.list}>
        {users.map((user) => (
          <UserRow key={user.id} user={user} />
        ))}

        {!isLoading && hiddenCount > 0 && (
          <Text variant="body-md/normal">
            {intl.formatToPlainString(t.GUILD_EVENT_DETAILS_USER_LIST_REMAINING, { userRemainCount: hiddenCount })}
          </Text>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.message}>
        <Spinner />
      </div>
    );
  }

  return (
    <Message>
      {hasFailed ? (
        <Heading variant="heading-sm/semibold" color="text-default">
          {intl.string(t.GUILD_EVENT_DETAILS_USER_LIST_FETCH_ERROR)}
        </Heading>
      ) : (
        <Heading variant="heading-xl/semibold" color="text-strong">
          {intl.string(t.GUILD_EVENT_DETAILS_USER_LIST_EMPTY_TITLE)}
        </Heading>
      )}
    </Message>
  );
};
