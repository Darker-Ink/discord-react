import { animated, useTransition } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './FolderServers.module.css';

const CLOSED = { size: 0 };
const OPEN = { size: 1 };

/** The same as the folder's icon, in milliseconds. */
const DURATION = 150;

interface FolderServersProps {
  id: string;
  name?: string;
  guildIds: string[];
  isOpen: boolean;
  renderServer: (guildId: string) => ReactNode;
}

/** The servers under an open folder. A closed one doesn't render them. */
export const FolderServers = ({ id, name, guildIds, isOpen, renderServer }: FolderServersProps) => {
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
          <ul id={id} className={styles.servers} aria-label={name}>
            {guildIds.map((guildId) => (
              <animated.li key={guildId} style={{ scale: size }}>
                {renderServer(guildId)}
              </animated.li>
            ))}
          </ul>
        </animated.div>
      ),
  );
};
