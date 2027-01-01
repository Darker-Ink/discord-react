import type { SavedMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BookmarkIcon, ClockIcon, RichTooltip, tokens } from 'discord-mana';
import { useEffect, type RefObject } from 'react';
import { useStore } from 'zustand';
import { dismissOverdue, inboxStore } from '@/shared/lib/inbox';
import { useInboxTip } from '@/shared/lib/inboxTip';

const ICONS = { clock: ClockIcon, bookmark: BookmarkIcon };

interface InboxTipProps {
  anchorRef: RefObject<HTMLElement | null>;
  overdue: SavedMessage[];
}

/** Says under the button what was saved, or that reminders are due since it was opened the last time. */
export const InboxTip = ({ anchorRef, overdue }: InboxTipProps) => {
  const { tip, isVisible } = useInboxTip();
  const openedAt = useStore(inboxStore, (state) => state.openedAt);
  const isDue = overdue.some(({ save_data: data }) => Date.parse(data.due_at!) > openedAt);

  // What was said last stays while it fades out.
  const shownTip = isVisible || !isDue ? tip : null;
  const Icon = ICONS[shownTip?.icon ?? 'clock'];

  useEffect(() => {
    if (!isDue) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismissOverdue();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDue]);

  return (
    <RichTooltip
      anchorRef={anchorRef}
      asContainer
      ariaHidden
      forceOpen={isVisible || isDue}
      hideOnClick={false}
      onTooltipHide={isDue ? dismissOverdue : undefined}
      position="bottom"
      align="right"
      caretConfig={{ align: 'end' }}
      asset={<Icon size="sm" color={shownTip ? 'var(--status-positive)' : tokens.colors.TEXT_STRONG} />}
      assetSize={20}
      body={shownTip?.text ?? intl.formatToPlainString(t.MESSAGE_REMINDERS_OVERDUE_COUNT, { count: overdue.length })}
    />
  );
};
