import { ChannelType, isStageSpeaker, Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { joinLiveChannel } from '@/features/events/lib/joinEvent';
import { SpeakerFaces } from '@/shared/components/SpeakerFaces';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './LiveNotice.module.css';

const MAX_FACES = 3;

/** Who speaks, and the button to join them. */
export const LiveNoticePeople = ({ channel }: { channel: Channel }) => {
  const { id, guild_id: guildId = '' } = channel;
  const isStage = channel.type === ChannelType.GuildStageVoice;
  const canConnect = usePermissions(id).can(Permissions.Connect);
  const isJoined = useClientStore('ownVoice', ({ channelId }) => channelId === id);
  const people = useClientStore('voiceParticipants', ({ participants }) => participants[guildId]?.[id]) ?? [];
  const speakers = isStage ? people.filter(({ state }) => isStageSpeaker(state)) : people;
  const [first] = speakers;

  return (
    <>
      {first && (
        <div className={styles.line}>
          <SpeakerFaces speakers={speakers.slice(0, MAX_FACES)} channel={channel} size={16} />

          <Text className={styles.names} variant="body-xs/normal" color="none">
            {speakers.length === 1
              ? first.name
              : intl.format(t.USER_SUMMARY_WITH_OTHERS, { name: first.name, count: speakers.length - 1 })}
          </Text>
        </div>
      )}

      {canConnect && !isJoined && (
        <Button
          variant="active"
          size="sm"
          text={intl.string(isStage ? t.STAGE_CHANNEL_JOIN_BUTTON : t.GUILD_EVENT_JOIN)}
          fullWidth
          onClick={() => joinLiveChannel(channel)}
        />
      )}
    </>
  );
};
