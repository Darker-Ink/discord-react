import type { CallStream, Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getAvatarURL } from '@/shared/lib/avatars';
import { HeaderPeople } from './HeaderPeople';
import styles from './StreamViewers.module.css';
import { Viewer } from './Viewer';

const MAX_AVATARS = 5;
const AVATAR_SIZE = 24;

/** The list stays this long after the mouse left, in milliseconds. */
const CLOSE_DELAY = 150;

interface StreamViewersProps {
  stream: CallStream;
  channel: Channel;
}

/** Who watches someone's screen. The mouse on them opens a list with their names. */
export const StreamViewers = ({ stream, channel }: StreamViewersProps) => {
  const facesRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isOpen, setOpen] = useState(false);
  const viewerIds = useClientStore('streams', ({ streams }) => streams[stream.id]?.viewerIds) ?? [];
  const users = useClientStore('users', (state) => state.users);
  const viewers = viewerIds.flatMap((id) => users[id] ?? []);
  const hasMore = viewers.length > MAX_AVATARS;

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const open = () => {
    clearTimeout(timerRef.current);
    setOpen(true);
  };

  const close = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  return viewers.length > 0 ? (
    <div onMouseEnter={open} onMouseLeave={close}>
      <Popout
        targetElementRef={facesRef}
        shouldShow={isOpen}
        position="bottom"
        onRequestClose={() => setOpen(false)}
        renderPopout={() => (
          <div onMouseEnter={open} onMouseLeave={close}>
            <HeaderPeople title={intl.formatToPlainString(t.SPECTATORS, { numViewers: viewers.length })}>
              {viewers.map((user) => (
                <Viewer key={user.id} user={user} channel={channel} />
              ))}
            </HeaderPeople>
          </div>
        )}
      >
        {() => (
          <div ref={facesRef} className={styles.viewers}>
            {viewers.slice(0, hasMore ? MAX_AVATARS - 1 : MAX_AVATARS).map((user) => (
              <img
                key={user.id}
                className={styles.viewer}
                src={getAvatarURL(user, channel.guild_id, { size: AVATAR_SIZE })}
                alt={user.username}
              />
            ))}

            {hasMore && <div className={styles.more}>+{viewers.length - MAX_AVATARS + 1}</div>}
          </div>
        )}
      </Popout>
    </div>
  ) : null;
};
