import type { Guild } from '@discord/core';
import { GuildIcon, GuildIconSizes, Mask, MaskIDs, NotchedSquircleMasks, Text } from 'discord-mana';
import styles from './GuildFaces.module.css';

const MAX_SHOWN = 3;
const MAX_COUNT = 99;
const SIZE = 24;

/** More than two characters need more space. */
const WIDE_COUNT_SIZE = SIZE + 8;

const MoreGuilds = ({ count }: { count: number }) => {
  const label = count > MAX_COUNT ? `>${MAX_COUNT}` : `+${count}`;

  return (
    <Mask mask={MaskIDs.SQUIRCLE} width={label.length > 2 ? WIDE_COUNT_SIZE : SIZE} height={SIZE}>
      <div className={styles.more}>
        <Text variant="body-xs/medium">{label}</Text>
      </div>
    </Mask>
  );
};

/** Up to three servers that overlap, or two and how many more there are. */
export const GuildFaces = ({ guilds }: { guilds: Guild[] }) => {
  const isCut = guilds.length > MAX_SHOWN;
  const shown = guilds.slice(0, isCut ? MAX_SHOWN - 1 : MAX_SHOWN);

  return (
    <ul className={styles.faces}>
      {shown.map((guild, index) => (
        <li key={guild.id}>
          <Mask
            mask={isCut || index < shown.length - 1 ? NotchedSquircleMasks[SIZE] : MaskIDs.SQUIRCLE}
            width={SIZE}
            height={SIZE}
          >
            <GuildIcon guild={guild} size={GuildIconSizes.SMALLER} active />
          </Mask>
        </li>
      ))}

      {isCut && (
        <li>
          <MoreGuilds count={guilds.length - shown.length} />
        </li>
      )}
    </ul>
  );
};
