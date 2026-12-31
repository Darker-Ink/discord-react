import clsx from 'clsx';
import { FolderIcon as OpenFolderIcon } from 'discord-mana';
import styles from './FolderIcon.module.css';
import { FolderPreview } from './FolderPreview';

interface FolderIconProps {
  guildIds: string[];
  isOpen: boolean;

  /** Plays animated server icons. */
  isAnimated: boolean;
}

/** A closed folder shows its first servers. The folder comes from above when it opens. */
export const FolderIcon = ({ guildIds, isOpen, isAnimated }: FolderIconProps) => (
  <div className={styles.window}>
    <div className={clsx(styles.faces, isOpen && styles.open)}>
      <div className={styles.folder}>
        <OpenFolderIcon size="sm" color="currentColor" />
      </div>

      <FolderPreview guildIds={guildIds} isAnimated={isAnimated} />
    </div>
  </div>
);
