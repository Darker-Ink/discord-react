import type { Channel } from '@discord-react/core';
import { HeaderBar, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ThreadMenu } from '@/features/channel-list';

const LABEL = 'More';

/** The last button in the header of a thread. */
export const ThreadMoreButton = ({ thread }: { thread: Channel }) => {
  const buttonRef = useRef<HTMLElement>(null);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      autoInvert={false}
      renderPopout={({ closePopout }) => <ThreadMenu thread={thread} onClose={closePopout} />}
    >
      {(props, { isShown }) => (
        <HeaderBar.Icon
          {...props}
          ref={buttonRef}
          icon={MoreHorizontalIcon}
          selected={isShown}
          tooltip={isShown ? null : LABEL}
          aria-label={LABEL}
          aria-haspopup="menu"
          aria-expanded={isShown}
        />
      )}
    </Popout>
  );
};
