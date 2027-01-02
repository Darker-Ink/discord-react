import { ActivityType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, GameControllerIcon, getPresenceStatus, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import type { Party } from '@/features/active-now/lib/parties';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getPlainStatus } from '@/shared/lib/getPlainStatus';
import { getDisplayName } from '@/shared/lib/names';
import { GameIcon } from './GameIcon';
import styles from './PartyHeader.module.css';
import { PlayingTime } from './PlayingTime';

const getTitle = ({ users }: Party) => {
  const [user1, user2 = ''] = users.map((user) => getDisplayName(user));

  if (users.length === 1) {
    return user1;
  }

  return users.length === 2
    ? intl.format(t.ACTIVITY_FEED_NOW_PLAYING_HEADER_TWO_KNOWN_ONLY, { user1, user2 })
    : intl.format(t.ACTIVITY_FEED_NOW_PLAYING_HEADER_TWO_KNOWN, { user1, user2, extras: users.length - 2 });
};

const describe = ({ users, games }: Party): { subtitle: ReactNode; icon: ReactNode } => {
  const [game] = games;

  if (!game) {
    return { subtitle: intl.string(t.ACTIVITY_FEED_NOW_PLAYING_IN_A_VOICE_CHANNEL), icon: null };
  }

  if (games.length > 1) {
    const icon = (
      <div className={styles.multiple}>
        <GameControllerIcon size="custom" width={18} height={18} color="var(--icon-muted)" />
      </div>
    );

    return { subtitle: intl.string(t.ACTIVITY_FEED_NOW_PLAYING_MULTIPLE_GAMES), icon };
  }

  const { activity, startedAt } = game;
  const icon = <GameIcon activity={activity} size={24} />;

  if (users.length === 1 && activity.type === ActivityType.Streaming) {
    return { subtitle: intl.string(t.ACTIVITY_FEED_NOW_STREAMING_TWITCH), icon };
  }

  if (users.length === 1 && activity.type === ActivityType.Listening) {
    return { subtitle: intl.formatToPlainString(t.ACTIVITY_FEED_NOW_PLAYING_LISTENING, { name: activity.name }), icon };
  }

  if (users.length === 1 && activity.type === ActivityType.Watching) {
    return { subtitle: intl.formatToPlainString(t.WATCHING, { name: activity.name }), icon };
  }

  return { subtitle: <PlayingTime name={activity.name} startedAt={startedAt} />, icon };
};

/** Who it is, and what they do. */
export const PartyHeader = ({ party }: { party: Party }) => {
  const [friend] = party.friends;
  const user = useVisibleUser(friend);
  const presence = usePresence(friend.id);
  const { subtitle, icon } = describe(party);

  return (
    <header className={styles.header}>
      <UserAvatar
        user={user}
        size={AvatarSizes.SIZE_32}
        status={getPlainStatus(presence)}
        isMobile={getPresenceStatus(presence).isMobileOnline}
      />

      <div className={styles.text}>
        <Text variant="body-md/semibold" lineClamp={1}>
          {getTitle(party)}
        </Text>

        <Text variant="body-sm/normal" color="text-muted" lineClamp={1}>
          {subtitle}
        </Text>
      </div>

      {icon}
    </header>
  );
};
