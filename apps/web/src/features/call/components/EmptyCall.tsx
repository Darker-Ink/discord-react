import { Permissions, type CallUser, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, PulseGradientRive, Text } from 'discord-mana';
import { useGuestNames } from '@/features/call/hooks/useGuestNames';
import { describePeople } from '@/features/call/lib/describePeople';
import { joinVoice } from '@/features/call/lib/joinVoice';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './EmptyCall.module.css';
import { ParticipantTile } from './ParticipantTile';

const MAX_TILES = 5;

/** With its margins, in pixels. */
const TILE_WIDTH = 168;

/** The tiles are small, so there's only a small avatar in them. */
const AVATAR_WIDTH = 48;

interface EmptyCallProps {
  channel: Channel;
  people: CallUser[];
}

/** A voice channel before the user joins it. */
export const EmptyCall = ({ channel, people }: EmptyCallProps) => {
  const canConnect = usePermissions(channel.id).can(Permissions.Connect);
  const getGuestName = useGuestNames(channel.guild_id);
  const name = useChannelName(channel);
  const columns = people.length === 4 ? 2 : 3;

  return (
    <div className={styles.screen}>
      <PulseGradientRive className={styles.background} />

      <div className={styles.tiles} style={{ maxWidth: TILE_WIDTH * columns }}>
        {people.slice(0, MAX_TILES).map((person) => (
          <ParticipantTile
            key={person.id}
            className={styles.tile}
            participant={person}
            channel={channel}
            width={AVATAR_WIDTH}
            isVideoHidden
          />
        ))}
      </div>

      <Heading className={styles.name} variant="heading-xxl/semibold">
        {name}
      </Heading>

      <Text className={styles.people} variant="body-sm/normal" color="text-default">
        {describePeople(people.map((person) => getGuestName(person.userId, person.name)))}
      </Text>

      <div className={styles.join}>
        <Button
          variant="overlay-primary"
          text={intl.string(canConnect ? t.JOIN_VOICE : t.CHANNEL_LOCKED_SHORT)}
          disabled={!canConnect}
          onClick={() => joinVoice(channel)}
        />
      </div>
    </div>
  );
};
