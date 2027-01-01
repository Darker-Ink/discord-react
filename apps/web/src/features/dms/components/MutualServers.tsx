import { intl, t } from '@discord/i18n';
import { GuildIcon, GuildIconSizes, Mask, MaskIDs, NotchedSquircleMasks, type GuildIconGuild } from 'discord-mana';
import styles from './MutualServers.module.css';

const MAX_ICONS = 3;
const ICON_SIZE = 16;

/** A dot, then the servers the user shares with someone. Goes after their username. */
export const MutualServers = ({ guilds }: { guilds: GuildIconGuild[] }) => {
  const shown = guilds.slice(0, guilds.length > MAX_ICONS ? MAX_ICONS - 1 : MAX_ICONS);

  return (
    <span className={styles.servers}>
      <svg className={styles.dot} width={2} height={2} viewBox="0 0 4 4" role="img" aria-hidden>
        <circle cx={2} cy={2} r={2} fill="currentColor" />
      </svg>

      <span className={styles.icons}>
        {shown.map((guild, index) => (
          <span key={guild.id} className={styles.icon}>
            <Mask
              mask={index < shown.length - 1 ? NotchedSquircleMasks[ICON_SIZE] : MaskIDs.SQUIRCLE}
              width={ICON_SIZE}
              height={ICON_SIZE}
            >
              <GuildIcon guild={guild} size={GuildIconSizes.SMOL} active showTooltip />
            </Mask>
          </span>
        ))}
      </span>

      <span className={styles.label}>
        {guilds.length === 1
          ? guilds[0].name
          : intl.formatToPlainString(t.MUTUAL_GUILDS_COUNT, { count: guilds.length })}
      </span>
    </span>
  );
};
