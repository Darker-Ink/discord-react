import clsx from 'clsx';
import { CircleErrorIcon, GuildIcon } from 'discord-mana';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './FolderPreview.module.css';

const SHOWN_SERVERS = 4;
const ICON_SIZE = 40;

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

interface FolderPreviewProps {
  guildIds: string[];

  /** Plays animated server icons. */
  isAnimated?: boolean;

  /** As big as a server. */
  isSmall?: boolean;
}

/** The first servers of a folder. */
export const FolderPreview = ({ guildIds, isAnimated = false, isSmall = false }: FolderPreviewProps) => (
  <div className={clsx(styles.servers, isSmall && styles.small)}>
    {guildIds.slice(0, SHOWN_SERVERS).map((id) => (
      <MiniIcon key={id} guildId={id} isAnimated={isAnimated} />
    ))}
  </div>
);
