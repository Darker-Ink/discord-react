import { ChannelType, isStageSpeaker, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HeadphonesIcon, Text } from 'discord-mana';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './LiveNotice.module.css';

/** The channel of the event, and how many people listen in a stage. */
export const LiveNoticePlace = ({ channel }: { channel: Channel }) => {
  const { id, name, guild_id: guildId = '' } = channel;
  const people = useClientStore('voiceParticipants', ({ participants }) => participants[guildId]?.[id]) ?? [];
  const audienceCount = people.filter(({ state }) => !isStageSpeaker(state)).length;

  return (
    <div className={styles.line}>
      <ChannelIcon
        className={styles.icon}
        channel={channel}
        size="custom"
        width={16}
        height={16}
        color="currentColor"
      />

      <Text className={styles.place} variant="body-xs/normal" color="none">
        {name}
      </Text>

      {channel.type === ChannelType.GuildStageVoice && (
        <>
          <Text className={styles.separator} variant="body-xs/normal" color="none" aria-hidden>
            •
          </Text>

          <HeadphonesIcon className={styles.icon} size="custom" width={14} height={14} color="currentColor" />

          <Text variant="body-xs/normal" color="none">
            {intl.format(t.LISTENING_COUNT, { count: audienceCount })}
          </Text>
        </>
      )}
    </div>
  );
};
