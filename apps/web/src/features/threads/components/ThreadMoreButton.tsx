import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { HeaderBar, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ThreadMenu } from '@/features/channel-list';
import { ThreadPanelMenu } from './ThreadPanelMenu';

interface ThreadMoreButtonProps {
  thread: Channel;

  /** Next to its channel, where there's less room for buttons. */
  isInPanel?: boolean;
}

/** What else can be done with an open thread, in its header. */
export const ThreadMoreButton = ({ thread, isInPanel = false }: ThreadMoreButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      autoInvert={false}
      renderPopout={({ closePopout }) => {
        const ThreadActions = isInPanel ? ThreadPanelMenu : ThreadMenu;

        return <ThreadActions thread={thread} onClose={closePopout} />;
      }}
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
