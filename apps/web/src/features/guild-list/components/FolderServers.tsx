import { animated, useTransition } from 'discord-mana';
import type { FolderEntry } from '@/features/guild-list/lib/entries';
import styles from './FolderServers.module.css';
import { GuildItem } from './GuildItem';

const CLOSED = { size: 0 };
const OPEN = { size: 1 };

/** The same as the folder's icon, in milliseconds. */
const DURATION = 150;

interface FolderServersProps {
  id: string;
  folder: FolderEntry;
  isOpen: boolean;
  selectedGuildId: string | null;

  /** Moves the focus to the folder. */
  onLeave: () => void;
}

/** The servers under an open folder. A closed one doesn't render them. */
export const FolderServers = ({ id, folder, isOpen, selectedGuildId, onLeave }: FolderServersProps) => {
  const renderServers = useTransition(isOpen, {
    initial: OPEN,
    from: CLOSED,
    enter: OPEN,
    leave: CLOSED,
    config: { duration: DURATION },
  });

  return renderServers(
    ({ size }, isShown) =>
      isShown && (
        <animated.div className={styles.window} style={{ gridTemplateRows: size.to((share) => `${share}fr`) }}>
          <ul id={id} className={styles.servers} aria-label={folder.name || undefined}>
            {folder.guildIds.map((guildId) => (
              <animated.li key={guildId} style={{ scale: size }}>
                <GuildItem guildId={guildId} isSelected={guildId === selectedGuildId} onLeave={onLeave} />
              </animated.li>
            ))}
          </ul>
        </animated.div>
      ),
  );
};
