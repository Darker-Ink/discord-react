import type { User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuItem } from 'discord-mana';
import { canInsertInto, insertIntoEditor } from '@/features/composer';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { getUserTag } from '@/shared/lib/names';

/** Writes the person's mention in the input of the open channel, when there is one. */
export const useMentionItem = (user: User) => {
  const { channelId } = useCurrentRoute();

  if (!channelId || !canInsertInto(channelId)) {
    return null;
  }

  return (
    <MenuItem
      id="mention"
      label={intl.string(t.MENTION)}
      action={() => insertIntoEditor(channelId, `@${getUserTag(user)}`, `<@${user.id}>`)}
    />
  );
};
