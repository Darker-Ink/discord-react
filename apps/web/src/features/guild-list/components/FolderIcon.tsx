import clsx from 'clsx';
import { CircleErrorIcon, GuildIcon, FolderIcon as OpenFolderIcon } from 'discord-mana';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './FolderIcon.module.css';

const SHOWN_SERVERS = 4;
const ICON_SIZE = 40;

interface FolderIconProps {
  guildIds: string[];
  isOpen: boolean;

  /** Plays animated server icons. */
  isAnimated: boolean;
}

const MiniIcon = ({ guildId, isAnimated }: { guildId: string; isAnimated: boolean }) => {
  const guild = useGuild(guildId);

  return guild ? (
    <GuildIcon
      guild={guild}
      size={GuildIcon.Sizes.MINI}
      iconSize={ICON_SIZE}
      animate={isAnimated}
      className={styles.server}
    />
  ) : (
    <div className={clsx(styles.server, styles.unavailable)}>
      <CircleErrorIcon size="custom" width="100%" height="100%" color="currentColor" />
    </div>
  );
};

/** A closed folder shows its first servers. The folder comes from above when it opens. */
export const FolderIcon = ({ guildIds, isOpen, isAnimated }: FolderIconProps) => (
  <div className={styles.window}>
    <div className={clsx(styles.faces, isOpen && styles.open)}>
      <div className={styles.folder}>
        <OpenFolderIcon size="sm" color="currentColor" />
      </div>

      <div className={styles.servers}>
        {guildIds.slice(0, SHOWN_SERVERS).map((id) => (
          <MiniIcon key={id} guildId={id} isAnimated={isAnimated} />
        ))}
      </div>
    </div>
  </div>
);
