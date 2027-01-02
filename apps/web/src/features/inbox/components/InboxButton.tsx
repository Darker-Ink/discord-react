import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { InboxIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { useStore } from 'zustand';
import { useOverdue } from '@/features/inbox/hooks/useOverdue';
import { TitleBarButton } from '@/shared/components/TitleBarButton';
import { closeInbox, inboxStore, toggleInbox } from '@/shared/lib/inbox';
import { useInboxTip } from '@/shared/lib/inboxTip';
import styles from './InboxButton.module.css';
import { InboxPopout } from './InboxPopout';
import { InboxTip } from './InboxTip';

export const InboxButton = () => {
  const buttonRef = useRef<HTMLElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const isOpen = useStore(inboxStore, (state) => state.isOpen);
  const overdue = useOverdue();
  const { isVisible: isPulsing } = useInboxTip();

  return (
    <div className={styles.wrapper}>
      <div className={clsx(styles.button, isPulsing && styles.pulsing)}>
        <Popout
          targetElementRef={buttonRef}
          shouldShow={isOpen}
          onRequestClose={closeInbox}
          position="bottom"
          align="right"
          animation={Popout.Animation.NONE}
          autoInvert={false}
          ignoreModalClicks
          clickTrap
          renderPopout={() => <InboxPopout />}
        >
          {() => (
            <TitleBarButton
              isJumpSection
              ref={buttonRef}
              icon={InboxIcon}
              label={intl.string(t.INBOX)}
              isSelected={isOpen}
              hasBadge={overdue.length > 0}
              onClick={toggleInbox}
            />
          )}
        </Popout>
      </div>

      <span ref={anchorRef} className={styles.anchor} aria-hidden />
      <InboxTip anchorRef={anchorRef} overdue={overdue} />
    </div>
  );
};
