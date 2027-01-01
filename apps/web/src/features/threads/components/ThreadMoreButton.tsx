import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { HeaderBar, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ThreadMenu } from '@/features/channel-list';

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
          tooltip={isShown ? null : intl.string(t.MORE)}
          aria-label={intl.string(t.MORE)}
          aria-haspopup="menu"
          aria-expanded={isShown}
        />
      )}
    </Popout>
  );
};
