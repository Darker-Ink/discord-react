import { intl, t } from '@discord-react/intl';
import { HeaderBar, Popout, ThreadIcon } from 'discord-mana';
import { useRef } from 'react';
import { useChannel } from '@/shared/hooks/useEntities';
import { useHeaderPopout } from '@/shared/hooks/useHeaderPopout';
import { ThreadBrowser } from './ThreadBrowser';

/** The button in the channel header that shows the channel's threads. */
export const ThreadsButton = ({ channelId }: { channelId: string }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const channel = useChannel(channelId);

  return (
    <Popout
      {...useHeaderPopout('threads')}
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      autoInvert={false}
      clickTrap
      renderPopout={({ closePopout }) => channel && <ThreadBrowser channel={channel} onClose={closePopout} />}
    >
      {(props, { isShown }) => (
        <HeaderBar.Icon
          {...props}
          ref={buttonRef}
          icon={ThreadIcon}
          selected={isShown}
          tooltip={isShown ? null : intl.string(t.THREADS)}
          aria-label={intl.string(t.THREADS)}
          aria-haspopup="dialog"
          aria-expanded={isShown}
        />
      )}
    </Popout>
  );
};
