import { intl, t } from '@discord/i18n';
import { confirmations } from '@discord/settings';
import { DoubleCheckmarkIcon, IconButton, Tooltip } from 'discord-mana';
import { guildModals } from '@/features/guilds';
import { client } from '@/shared/lib/client';

const markAllRead = (isConfirmed: boolean) => {
  if (isConfirmed || !confirmations.get('markAllAsRead')) {
    void client.inbox.readAllUnreads();
  } else {
    void guildModals.markAllAsRead.open({ onConfirm: client.inbox.readAllUnreads });
  }
};

export const MarkAllReadButton = () => {
  const label = intl.string(t.MARK_ALL_AS_READ);

  return (
    <Tooltip text={label}>
      <IconButton
        variant="secondary"
        size="sm"
        icon={DoubleCheckmarkIcon}
        aria-label={label}
        onClick={({ shiftKey }) => markAllRead(shiftKey)}
      />
    </Tooltip>
  );
};
