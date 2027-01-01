import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { GroupIcon, Heading, ScrollerThin, Spinner, Text } from 'discord-mana';
import sparkleBottom from '@/features/events/assets/sparkle-bottom.svg';
import sparkleTop from '@/features/events/assets/sparkle-top.svg';
import { useInterestedUsers } from '@/features/events/hooks/useInterestedUsers';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { InterestedUserRow } from './InterestedUserRow';
import styles from './InterestedTab.module.css';

interface InterestedTabProps {
  event: ScheduledEvent;

  /** The event of a series that was picked. */
  occurrenceId: string | null;

  interestedCount: number;
}

/** That many are loaded at most. */
const MAX_USERS = 100;

const Message = ({ children }: { children: ReactNode }) => (
  <div className={styles.message}>
    <div className={styles.artwork}>
      <img
        className={styles.sparkleBottom}
        src={sparkleBottom}
        alt={intl.string(t.MEMBER_VERIFICATION_VERIFICATION_ICON)}
      />

      <div className={styles.circle}>
        <GroupIcon size="custom" width={40} height={40} color="currentColor" />
      </div>

      <img src={sparkleTop} alt={intl.string(t.MEMBER_VERIFICATION_VERIFICATION_ICON)} />
    </div>

    {children}
  </div>
);

export const InterestedTab = ({ event, occurrenceId, interestedCount }: InterestedTabProps) => {
  const { users, isLoading, hasFailed } = useInterestedUsers(event, occurrenceId);
  const hiddenCount = users.length >= MAX_USERS ? interestedCount - users.length : 0;

  if (users.length > 0) {
    return (
      <ScrollerThin className={styles.list}>
        {users.map((eventUser) => (
          <InterestedUserRow key={eventUser.user_id} eventUser={eventUser} guildId={event.guild_id} />
        ))}

        {hiddenCount > 0 && (
          <div className={styles.more}>
            <div className={styles.smallCircle}>
              <GroupIcon size="custom" width={14} height={14} color="currentColor" />
            </div>

            <Text variant="body-md/normal">
              {intl.format(t.GUILD_EVENT_DETAILS_USER_LIST_REMAINING, { userRemainCount: hiddenCount })}
            </Text>
          </div>
        )}
      </ScrollerThin>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.message}>
        <Spinner type="spinningCircle" />
      </div>
    );
  }

  return (
    <Message>
      {hasFailed ? (
        <Heading className={styles.error} variant="heading-sm/semibold" color="text-default">
          {intl.string(t.GUILD_EVENT_DETAILS_USER_LIST_FETCH_ERROR)}
        </Heading>
      ) : (
        <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
          {intl.string(t.GUILD_EVENT_DETAILS_USER_LIST_EMPTY_TITLE)}
        </Heading>
      )}
    </Message>
  );
};
