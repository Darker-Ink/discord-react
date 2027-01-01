import type { CallUser } from '@discord/core';
import { animated } from '@react-spring/web';
import { useTransition } from 'discord-mana';
import type { OpenTileMenu } from '@/features/call';
import { CallAvatar } from './CallAvatar';
import styles from './CallAvatars.module.css';

/** In pixels. */
const SIZE = 80;
const SMALL_SIZE = 40;
const MARGIN = 16;

interface CallAvatarsProps {
  people: CallUser[];

  /** Of the call, in pixels. */
  width: number;

  onMenu: OpenTileMenu;
}

/** Everyone in a call without videos, next to each other. */
export const CallAvatars = ({ people, width, onMenu }: CallAvatarsProps) => {
  const isSmall = (SIZE + MARGIN) * people.length > width;
  const size = isSmall ? SMALL_SIZE : SIZE;

  const transition = useTransition(people, {
    keys: ({ id }: CallUser) => id,
    initial: null,
    from: { scale: 0.7, opacity: 0, width: 0 },
    enter: { scale: 1, opacity: 1, width: size },
    update: { width: size },
    leave: { scale: 0.7, opacity: 0, width: 0 },
    config: { duration: 200 },
  });

  return (
    <div className={styles.people} role="list">
      {transition(({ width: shownWidth, ...motion }, participant) => (
        <animated.div role="listitem" className={styles.person} style={{ width: shownWidth }}>
          <animated.div style={motion}>
            <CallAvatar
              participant={participant}
              isSmall={isSmall}
              onMenu={(event) => onMenu(participant, event, { isMinimal: false, onClose: () => undefined })}
            />
          </animated.div>
        </animated.div>
      ))}
    </div>
  );
};
