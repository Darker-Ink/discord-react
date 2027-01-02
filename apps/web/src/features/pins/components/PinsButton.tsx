import { intl, t } from '@discord/i18n';
import { HeaderBar, PinIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { useHasUnreadPins } from '@/features/pins/hooks/useHasUnreadPins';
import { useChannel } from '@/shared/hooks/useEntities';
import { useHeaderPopout } from '@/shared/hooks/useHeaderPopout';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import { PinsPopout } from './PinsPopout';

/** The button in the channel header that shows the pinned messages. */
export const PinsButton = ({ channelId }: { channelId: string }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const channel = useChannel(channelId);
  const hasUnread = useHasUnreadPins(channelId);
  const label = intl.string(t.PINNED_MESSAGES);
  const popout = useHeaderPopout('pins');

  useShortcutTarget('togglePins', () => (popout.shouldShow ? popout.onRequestClose() : popout.onRequestOpen()));

  return (
    <Popout
      {...popout}
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      autoInvert={false}
      clickTrap
      ignoreModalClicks
      renderPopout={({ closePopout }) => channel && <PinsPopout channel={channel} onClose={closePopout} />}
    >
      {(props, { isShown }) => (
        <HeaderBar.Icon
          {...props}
          ref={buttonRef}
          icon={PinIcon}
          iconSize={20}
          selected={isShown}
          badge={hasUnread ? { type: 'unread', position: 'bottom' } : null}
          tooltip={isShown ? null : label}
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={isShown}
        />
      )}
    </Popout>
  );
};
