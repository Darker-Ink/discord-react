import type { Guild } from '@discord/core';
import { getGuildAcronym, getGuildIconURL, Text } from 'discord-mana';
import styles from './ServerPicture.module.css';

interface ServerPictureProps {
  server: Guild;
  size: number;
}

/** Without a shape, which comes from what it's in. */
export const ServerPicture = ({ server, size }: ServerPictureProps) => {
  const url = getGuildIconURL({ id: server.id, icon: server.icon, size });

  return url ? (
    <img src={url} alt={server.name} width={size} height={size} />
  ) : (
    <div className={styles.acronym}>
      <Text variant="body-md/semibold" color="text-subtle">
        {getGuildAcronym(server.name)}
      </Text>
    </div>
  );
};
