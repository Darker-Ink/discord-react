import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { CallLobby, useCanInviteToVoice, useGuestNames } from '@/features/call';
import { openInvite } from '@/features/invites';
import { useSpeakerTiles } from '@/features/stages/hooks/useSpeakerTiles';
import { describeSpeakers } from '@/features/stages/lib/describeSpeakers';
import styles from './StageLobby.module.css';

/** A stage channel before the user joins it. */
export const StageLobby = ({ channel }: { channel: Channel }) => {
  const { id, guild_id: guildId = '' } = channel;
  const people = useSpeakerTiles(channel).filter((tile) => tile.kind === 'user');
  const getGuestName = useGuestNames(guildId);
  const canInvite = useCanInviteToVoice(channel);

  return (
    <CallLobby
      className={styles.lobby}
      channel={channel}
      people={people}
      description={describeSpeakers(people.map(({ userId, name }) => getGuestName(userId, name)))}
      descriptionVariant="heading-lg/medium"
      nameVariant="heading-xxl/medium"
      joinText={intl.string(t.STAGE_CHANNEL_JOIN)}
      buttons={
        canInvite && (
          <Button variant="secondary" text={intl.string(t.INSTANT_INVITE)} onClick={() => openInvite(guildId, id)} />
        )
      }
    />
  );
};
