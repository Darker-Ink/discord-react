import type { Guild } from '@discord/core';
import { getGuildAcronym, getGuildIconURL, Text } from 'discord-mana';
import styles from './GuildStack.module.css';
import { StackedIcons } from './StackedIcons';

const SIZE = 48;

const GuildPicture = ({ guild }: { guild: Guild }) => {
  const source = getGuildIconURL({ id: guild.id, icon: guild.icon, size: SIZE });

  if (source) {
    return <img src={source} alt={guild.name} width={SIZE} height={SIZE} />;
  }

  return (
    <div className={styles.acronym}>
      <Text variant="body-md/semibold" color="text-subtle">
        {getGuildAcronym(guild.name)}
      </Text>
    </div>
  );
};

/** The first two servers, at the end of a row. */
export const GuildStack = ({ guilds: [front, back] }: { guilds: Guild[] }) => (
  <StackedIcons shape="squircle" front={<GuildPicture guild={front} />} back={back && <GuildPicture guild={back} />} />
);
