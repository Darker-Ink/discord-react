import { getStreamKey, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, Clickable, Text } from 'discord-mana';
import type { PartyVoice } from '@/features/active-now/lib/parties';
import { useStreamPreview } from '@/features/call';
import { watchStream } from '@/features/voice';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName } from '@/shared/lib/names';
import { PartySection } from './PartySection';
import styles from './StreamSection.module.css';

interface StreamSectionProps {
  user: User;
  voice: PartyVoice;
}

/** A picture of someone's screen. Clicking it joins their voice channel and watches it. */
export const StreamSection = ({ user, voice: { channel, guild } }: StreamSectionProps) => {
  const picture = useStreamPreview(getStreamKey({ guildId: guild.id, channelId: channel.id, ownerId: user.id }));
  const name = getDisplayName(user);

  return (
    <PartySection
      image={<UserAvatar user={useVisibleUser(user)} size={AvatarSizes.SIZE_32} />}
      title={name}
      lines={[intl.string(t.SHARING_SCREEN)]}
    >
      <Clickable
        className={styles.preview}
        aria-label={intl.formatToPlainString(t.WATCH_USER_STREAM, { streamerName: name })}
        onClick={(event) => {
          event.stopPropagation();
          void watchStream(channel, user.id);
        }}
      >
        {picture && <img className={styles.picture} src={picture} alt="" draggable={false} />}

        <Text className={styles.label} variant="body-sm/medium" color="text-overlay-light">
          {intl.string(t.WATCH_STREAM)}
        </Text>
      </Clickable>
    </PartySection>
  );
};
