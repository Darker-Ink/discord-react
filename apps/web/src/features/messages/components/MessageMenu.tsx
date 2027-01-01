import { isThread, type Message } from '@discord-react/core';
import {
  ArrowAngleLeftUpIcon,
  ArrowAngleRightUpIcon,
  BookmarkOutlineIcon,
  ChatMarkUnreadIcon,
  ChatSpeakIcon,
  ChevronSmallRightIcon,
  ClockXIcon,
  CopyIcon,
  FlagIcon,
  IdIcon,
  LinkIcon,
  Menu,
  MenuGroup,
  MenuItem,
  PencilIcon,
  PinIcon,
  ThreadIcon,
  TrashIcon,
  type MenuIconComponent,
  type MenuItemProps,
} from 'discord-mana';
import { startEditing } from '@/features/composer';
import { openEndPoll, openForward, openReportMessage } from '@/features/message-modals';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import type { MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { copy, remove, reply, togglePin } from '@/features/messages/lib/messageActions';
import { useQuickReactions } from '@/features/messages/hooks/useQuickReactions';
import { renderQuickReactions } from '@/features/messages/lib/renderQuickReactions';
import { speak } from '@/features/messages/lib/speak';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getChannelLink } from '@/shared/lib/routes';

const QUICK_REACTIONS = 4;

interface MessageMenuProps {
  message: Message;

  /** What was clicked in the message, for a menu that opens on a right click. */
  target?: MenuTarget;

  onClose: () => void;
}

/** Menus read their children, so this can't be a component. Without an action it's something we don't have yet. */
const renderItem = (label: string, icon: MenuIconComponent, action?: MenuItemProps['action'], isDangerous = false) => (
  <MenuItem
    key={label}
    id={label}
    label={label}
    color={isDangerous ? 'danger' : 'default'}
    icon={icon}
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
  const quickReactions = useQuickReactions(QUICK_REACTIONS);
  const isDeveloper = useDeveloperMode();
  const channel = useChannel(channelId);
  const isInThread = channel && isThread(channel);
  const abilities = getAbilities(message, channelAbilities, viewer.userId);

  return (
    <Menu navId="message" aria-label="Message Actions" onClose={onClose} onSelect={undefined}>
      {target && renderTargetItems(target)}

      {abilities.canReact && (
        <MenuGroup>
          {renderQuickReactions(message, quickReactions)}
          {renderItem('Add Reaction', ChevronSmallRightIcon)}
        </MenuGroup>
      )}

      <MenuGroup>
        {abilities.canEdit && renderItem('Edit Message', PencilIcon, () => startEditing(channelId, id))}
        {abilities.canReply && renderItem('Reply', ArrowAngleLeftUpIcon, (event) => reply(message, event))}
        {abilities.canForward && renderItem('Forward', ArrowAngleRightUpIcon, () => void openForward(message))}
        {abilities.canForward && guildId && !isInThread && renderItem('Create Thread', ThreadIcon)}
      </MenuGroup>

      <MenuGroup>
        {content && renderItem('Copy Text', CopyIcon, () => copy(content))}

        {abilities.canPin &&
          renderItem(pinned ? 'Unpin Message' : 'Pin Message', PinIcon, (event) => togglePin(message, event))}

        {abilities.canForward && renderItem('Bookmark Message', BookmarkOutlineIcon)}
        {abilities.canForward && renderItem('Create Reminder', ChevronSmallRightIcon)}
        {abilities.canForward && renderItem('Apps', ChevronSmallRightIcon)}

        {sendState === 'failed' && (
          <MenuItem id="resend" label="Resend message" action={() => client.messages.retry(message)} />
        )}

        {!sendState && renderItem('Mark Unread', ChatMarkUnreadIcon, () => void client.readStates.markUnread(message))}
        {!sendState && renderItem('Copy Message Link', LinkIcon, () => copy(getChannelLink(guildId, channelId, id)))}
        {content && renderItem('Speak Message', ChatSpeakIcon, () => speak(content))}
        {abilities.canEndPoll && renderItem('End Poll Now', ClockXIcon, () => void openEndPoll(message))}
      </MenuGroup>

      <MenuGroup>
        {(abilities.canDelete || sendState === 'failed') &&
          renderItem('Delete Message', TrashIcon, (event) => remove(message, event), true)}

        {abilities.canForward &&
          message.author.id !== viewer.userId &&
          renderItem('Report Message', FlagIcon, () => void openReportMessage(message), true)}
      </MenuGroup>

      <MenuGroup>{isDeveloper && !sendState && renderItem('Copy Message ID', IdIcon, () => copy(id))}</MenuGroup>
    </Menu>
  );
};
