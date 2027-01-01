import { isEventActive, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Avatar, getDefaultAvatarURL, MicrophoneIcon, Text } from 'discord-mana';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { useStage } from '@/features/stages';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './EventSpeakers.module.css';

const MAX_SHOWN = 5;

const Speakers = ({ channel }: { channel: Channel }) => {
  const { speakers } = useStage(channel);
  const shown = speakers.slice(0, MAX_SHOWN);
  const hiddenCount = speakers.length - shown.length;

  if (shown.length === 0) {
    return null;
  }

  return (
    <div className={styles.speakers}>
      {shown.map(({ state, user, name }) => (
        <div key={state.user_id} className={styles.speaker}>
          {user && <Avatar src={getDefaultAvatarURL(user, 20)} size="SIZE_20" aria-label={name} />}

          <Text className={styles.name} variant="body-sm/normal">
            {name}
          </Text>
        </div>
      ))}

      {hiddenCount > 0 && (
        <div className={styles.speaker}>
          <div className={styles.microphone}>
            <MicrophoneIcon size="custom" height={12} color="currentColor" />
          </div>

          <Text className={styles.name} variant="body-sm/normal">
            {intl.format(t.GUILD_EVENT_MORE_SPEAKERS, { count: hiddenCount })}
          </Text>
        </div>
      )}
    </div>
  );
};

/** Who's on the stage of an event that's going on. */
export const EventSpeakers = ({ event, channelId }: { event: ScheduledEvent; channelId: string }) => {
  const channel = useChannel(channelId);

  return isEventActive(event) && channel && <Speakers channel={channel} />;
};
