import { intl, t } from '@discord/i18n';
import type { Channel } from '@discord/core';
import { Tooltip } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './CurrentSpeakers.module.css';

const MAX_SPEAKERS = 3;

const AVATAR_SIZE = 24;

/** Who talks without being on the screen, while only people with a camera are shown. */
export const CurrentSpeakers = ({ channel }: { channel: Channel }) => {
  const ownUserId = useClientStore('ownVoice', ({ userId }) => userId);
  const users = useClientStore('users', (state) => state.users);

  // Who talks for the longest comes first.
  const speakerIds = useClientStore('speaking', ({ voice }) => {
    return Object.keys(voice)
      .filter((userId) => userId !== ownUserId)
      .sort((a, b) => voice[a].since - voice[b].since);
  });

  const hiddenIds = useClientStore('callParticipants', ({ calls }) => {
    const participants = calls[channel.id]?.participants ?? [];

    return participants.flatMap((person) => (person.kind === 'user' && !person.hasVideo ? person.userId : []));
  });

  const speakers = speakerIds.flatMap((userId) => (hiddenIds.includes(userId) ? (users[userId] ?? []) : []));

  return speakers.length > 0 ? (
    <div className={styles.speakers}>
      {speakers.slice(0, MAX_SPEAKERS).map((user) => (
        <Tooltip
          key={user.id}
          text={intl.formatToPlainString(t.CHANNEL_CALL_CURRENT_SPEAKER, { username: user.username })}
          position="bottom"
        >
          <div className={styles.speaker}>
            <img src={getAvatarURL(user, channel.guild_id, { size: AVATAR_SIZE })} alt={user.username} />
          </div>
        </Tooltip>
      ))}
    </div>
  ) : null;
};
