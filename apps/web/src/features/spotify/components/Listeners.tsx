import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Popout, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { ListenerAvatar } from './ListenerAvatar';
import { ListenerList } from './ListenerList';
import styles from './Listeners.module.css';

const MOST_COUNTED = 99;

interface ListenersProps {
  people: User[];
  hostId: string;

  /** How many fit, with the one that counts the others. */
  max: number;
}

/** The faces in the bar. The last one opens the list of everyone when they don't fit. */
export const Listeners = ({ people, hostId, max }: ListenersProps) => {
  const moreRef = useRef<HTMLElement>(null);
  const shown = people.length > max ? people.slice(0, max - 1) : people;
  const moreCount = Math.min(people.length - shown.length, MOST_COUNTED);

  return (
    <div className={styles.people}>
      {shown.map((user, index) => (
        <ListenerAvatar
          key={user.id}
          user={user}
          isHost={user.id === hostId}
          isCut={moreCount > 0 || index < shown.length - 1}
        />
      ))}

      {moreCount > 0 && (
        <Popout
          targetElementRef={moreRef}
          renderPopout={() => (
            <ListenerList
              title={intl.formatToPlainString(t.SPOTIFY_LISTEN_ALONG_LISTENING_ALONG_COUNT, { count: people.length })}
              people={people}
            />
          )}
        >
          {(props) => (
            <Tooltip text={intl.string(t.SPOTIFY_LISTEN_ALONG_LISTENERS)}>
              <Clickable {...props} innerRef={moreRef} className={styles.more}>
                +{moreCount}
              </Clickable>
            </Tooltip>
          )}
        </Popout>
      )}
    </div>
  );
};
