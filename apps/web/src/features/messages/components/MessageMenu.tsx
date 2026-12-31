import type { Message } from '@discord-react/core';
import {
  ArrowAngleLeftUpIcon,
  ChatMarkUnreadIcon,
  CopyIcon,
  IdIcon,
  LinkIcon,
  Menu,
  MenuGroup,
  MenuItem,
  PencilIcon,
  PinIcon,
  RetryIcon,
  TrashIcon,
  type MenuIconComponent,
  type MenuItemProps,
} from 'discord-mana';
import { startEditing } from '@/features/composer';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import type { MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { copy, remove, reply, togglePin } from '@/features/messages/lib/messageActions';
import { client } from '@/shared/lib/client';
import { getChannelLink } from '@/shared/lib/routes';

interface MessageMenuProps {
  message: Message;

  /** What was clicked in the message, for a menu that opens on a right click. */
  target?: MenuTarget;

  onClose: () => void;
}

/** Menus read their children, so this can't be a component. */
const renderItem = (label: string, icon: MenuIconComponent, action: MenuItemProps['action'], isDangerous = false) => (
  <MenuItem
    key={label}
    id={label}
    label={label}
    color={isDangerous ? 'danger' : 'default'}
    leadingAccessory={{ type: 'icon', icon }}
    action={action}
  />
);

const renderTargetItems = ({ selection, link }: MenuTarget) => (
  <MenuGroup>
    {selection && renderItem('Copy', CopyIcon, () => copy(selection))}
    {link && renderItem('Copy Link', LinkIcon, () => copy(link))}
  </MenuGroup>
);

export const MessageMenu = ({ message, target, onClose }: MessageMenuProps) => {
  const { guildId, viewer, channelAbilities } = useMessageContext();
  const { id, channel_id: channelId, content, pinned, sendState } = message;
  const abilities = getAbilities(message, channelAbilities, viewer.userId);

  return (
    <Menu navId="message" aria-label="Message Actions" onClose={onClose} onSelect={undefined}>
      {target && renderTargetItems(target)}

      <MenuGroup>
        {sendState === 'failed' && renderItem('Retry', RetryIcon, () => client.messages.retry(message))}
        {abilities.canEdit && renderItem('Edit Message', PencilIcon, () => startEditing(channelId, id))}
        {abilities.canReply && renderItem('Reply', ArrowAngleLeftUpIcon, (event) => reply(message, event))}
      </MenuGroup>

      <MenuGroup>
        {content && renderItem('Copy Text', CopyIcon, () => copy(content))}

        {abilities.canPin &&
          renderItem(pinned ? 'Unpin Message' : 'Pin Message', PinIcon, (event) => togglePin(message, event))}

        {!sendState && renderItem('Mark Unread', ChatMarkUnreadIcon, () => void client.channels.markUnread(message))}
        {!sendState && renderItem('Copy Message Link', LinkIcon, () => copy(getChannelLink(guildId, channelId, id)))}
      </MenuGroup>

      <MenuGroup>
        {(abilities.canDelete || sendState === 'failed') &&
          renderItem('Delete Message', TrashIcon, (event) => remove(message, event), true)}
      </MenuGroup>

      <MenuGroup>{!sendState && renderItem('Copy Message ID', IdIcon, () => copy(id))}</MenuGroup>
    </Menu>
  );
};
