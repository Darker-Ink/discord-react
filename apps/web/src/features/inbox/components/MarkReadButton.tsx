import type { UnreadEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, DoubleCheckmarkIcon } from 'discord-mana';
import { useShiftKey } from '@/shared/hooks/useShiftKey';
import { client } from '@/shared/lib/client';
import { CardButton } from './CardButton';

/** With shift it's for the whole server. */
export const MarkReadButton = ({ entry }: { entry: UnreadEntry }) => {
  const isShiftPressed = useShiftKey();
  const guildId = isShiftPressed ? entry.guildId : null;

  return guildId ? (
    <CardButton
      label={intl.string(t.MARK_GUILD_AS_READ)}
      icon={DoubleCheckmarkIcon}
      onClick={() => void client.inbox.readGuildUnreads(guildId)}
    />
  ) : (
    <CardButton
      label={intl.string(t.MARK_AS_READ)}
      icon={CheckmarkLargeIcon}
      onClick={() => void client.inbox.readUnread(entry)}
    />
  );
};
