import { useRef } from 'react';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BookmarkIcon, ClockIcon, InboxIcon, RichTooltip } from 'discord-mana';
import { useInboxTip } from '@/shared/lib/inboxTip';
import styles from './InboxButton.module.css';
import { TitleBarButton } from './TitleBarButton';

const ICONS = { clock: ClockIcon, bookmark: BookmarkIcon };

/** Opens nothing yet. */
export const InboxButton = () => {
  const { tip, isVisible } = useInboxTip();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const Icon = ICONS[tip?.icon ?? 'clock'];

  return (
    <div className={styles.wrapper}>
      <div className={clsx(styles.button, isVisible && styles.pulsing)}>
        <TitleBarButton icon={InboxIcon} label={intl.string(t.INBOX)} />
      </div>

      <span ref={anchorRef} className={styles.anchor} aria-hidden />

      <RichTooltip
        anchorRef={anchorRef}
        asContainer
        ariaHidden
        forceOpen={isVisible}
        hideOnClick={false}
        position="bottom"
        align="right"
        caretConfig={{ align: 'end' }}
        asset={<Icon size="sm" color="var(--status-positive)" />}
        assetSize={20}
        body={tip?.text}
      />
    </div>
  );
};
