import { type Channel, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatMarkUnreadIcon, LinkIcon, Menu, MenuGroup, MenuItem, PinIcon, TrashIcon } from 'discord-mana';
import { useChannelAbilities } from '@/features/messages/hooks/useChannelAbilities';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import type { MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { copy, copyLink, remove, togglePin } from '@/features/messages/lib/messageActions';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getChannelLink } from '@/shared/lib/routes';

interface SearchResultMenuProps {
  message: Message;
  channel: Channel;

  /** What was clicked in the message. */
  target: MenuTarget;

  onClose: () => void;
}

/** What can be done with a message that isn't in the chat. */
export const SearchResultMenu = ({ message, channel, target, onClose }: SearchResultMenuProps) => {
  const { id, author, pinned } = message;
  const abilities = getAbilities(message, useChannelAbilities(channel), useCurrentUser()?.id ?? '');
  const copyMessageId = useCopyIdItem(intl.string(t.COPY_ID_MESSAGE), id, { isIconLast: true });
  const copyAuthorId = useCopyIdItem(intl.string(t.COPY_ID_AUTHOR), author.id, { isIconLast: true });
  const { selection, link } = target;

  return (
    <Menu
      navId="search-result"
      aria-label={intl.string(t.MESSAGE_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {selection && <MenuItem id="copy" label={intl.string(t.COPY)} action={() => copy(selection)} />}
      </MenuGroup>

      <MenuGroup>
        {abilities.canPin && (
          <MenuItem
            id="pin"
            label={intl.string(pinned ? t.UNPIN_MESSAGE : t.PIN_MESSAGE)}
            icon={PinIcon}
            action={(event) => togglePin(message, event)}
          />
        )}

        <MenuItem
          id="mark-unread"
          label={intl.string(t.MARK_UNREAD)}
          icon={ChatMarkUnreadIcon}
          action={() => void client.readStates.markUnread(message)}
        />

        <MenuItem
          id="copy-message-link"
          label={intl.string(t.COPY_MESSAGE_LINK)}
          icon={LinkIcon}
          action={() => copy(getChannelLink(channel.guild_id, channel.id, id))}
        />

        {abilities.canDelete && (
          <MenuItem
            id="delete"
            label={intl.string(t.DELETE_MESSAGE)}
            color="danger"
            icon={TrashIcon}
            action={(event) => remove(message, event)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {link && <MenuItem id="copy-link" label={intl.string(t.COPY_LINK)} action={() => void copyLink(link)} />}
      </MenuGroup>

      <MenuGroup>
        {copyMessageId}
        {copyAuthorId}
      </MenuGroup>
    </Menu>
  );
};
