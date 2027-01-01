import { clsx } from 'clsx';
import type { CallUser, Channel } from '@discord/core';
import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, Text, type TextProps } from 'discord-mana';
import type { ReactNode } from 'react';
import { joinVoice } from '@/features/voice';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { CallLights } from './CallLights';
import styles from './CallLobby.module.css';
import { ParticipantTile } from './ParticipantTile';

const MAX_TILES = 5;

/** With its margins, in pixels. */
const TILE_WIDTH = 168;

/** The tiles are small, so there's only a small avatar in them. */
const AVATAR_WIDTH = 48;

interface CallLobbyProps {
  channel: Channel;
  people: CallUser[];
  description: string;
  descriptionVariant: TextProps['variant'];
  nameVariant: 'heading-xxl/semibold' | 'heading-xxl/medium';
  joinText: string;
  className?: string;

  /** Next to the button to join. */
  buttons?: ReactNode;
}

/** A voice or stage channel before the user joins it. */
export const CallLobby = ({
  channel,
  people,
  description,
  descriptionVariant,
  nameVariant,
  joinText,
  className,
  buttons,
}: CallLobbyProps) => {
  const canConnect = usePermissions(channel.id).can(Permissions.Connect);
  const name = useChannelName(channel);
  const columns = people.length === 4 ? 2 : 3;

  return (
    <div className={clsx(styles.screen, className)}>
      <CallLights />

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

      <Heading className={styles.name} variant={nameVariant}>
        {name}
      </Heading>

      <Text className={styles.people} variant={descriptionVariant} color="text-default" tag="div">
        {description}
      </Text>

      <div className={styles.buttons}>
        <Button
          variant="overlay-primary"
          text={canConnect ? joinText : intl.string(t.CHANNEL_LOCKED_SHORT)}
          disabled={!canConnect}
          onClick={() => void joinVoice(channel)}
        />

        {buttons}
      </div>
    </div>
  );
};
