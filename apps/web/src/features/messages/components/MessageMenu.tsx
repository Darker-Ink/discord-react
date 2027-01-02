import type { Message } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  ApplicationCommandType,
  ArrowAngleLeftUpIcon,
  ArrowAngleRightUpIcon,
  ChatMarkUnreadIcon,
  ChatSpeakIcon,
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
  ReactionMinusIcon,
  ThreadIcon,
  TrashIcon,
  ViewReactionIcon,
  type MenuIconComponent,
  type MenuItemProps,
} from 'discord-mana';
import { useCommandsItem } from '@/features/commands';
import { startEditing } from '@/features/composer';
import { messageModals, openEndPoll, openForward, openReactions, openReportMessage } from '@/features/message-modals';
import { renderImageItems, renderLinkItems, renderSearchItem } from '@/features/page-menus';
import { openNewThread } from '@/features/threads/lib/threadPanels';
import { useExpressionItems } from '@/features/messages/hooks/useExpressionItems';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import type { MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { copy, copyLink, remove, reply, retry, togglePin } from '@/features/messages/lib/messageActions';
import { useMenuReactions } from '@/features/messages/hooks/useMenuReactions';
import { useSavedItems } from '@/features/messages/hooks/useSavedItems';
import { openReactionPicker } from '@/features/messages/lib/reactionPickerStore';
import { renderMoreReactions, renderQuickReactions } from '@/features/messages/lib/renderQuickReactions';
import { speak } from '@/shared/lib/speak';
import { useChannel } from '@/shared/hooks/useEntities';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { client } from '@/shared/lib/client';
import { getChannelLink } from '@/shared/lib/routes';

const QUICK_REACTIONS = 4;
const MORE_REACTIONS = 12;

/** Discord leaves these out of the row at the top. */
const NOT_QUICK = ['slight_smile', 'frowning', 'smile', 'stuck_out_tongue', 'wink'];

interface MessageMenuProps {
  message: Message;

  /** What was clicked in the message, for a menu that opens on a right click. */
  target?: MenuTarget;

  onClose: () => void;
}

/** Menus read their children, so this can't be a component. Without an action it's something we don't have yet. */
const renderItem = (
  message: PlainMessage,
  icon: MenuIconComponent,
  action?: MenuItemProps['action'],
  isDangerous = false,
) => {
  const label = intl.string(message);

  return (
    <MenuItem
      key={label}
      id={label}
      label={label}
      color={isDangerous ? 'danger' : 'default'}
      icon={icon}
      action={action}
    />
  );
};

const renderTargetItems = ({ selection, link }: MenuTarget) => (
  <>
    <MenuGroup>
      {selection && renderItem(t.COPY, CopyIcon, () => copy(selection))}
      {!window.desktop && link && renderItem(t.COPY_LINK, LinkIcon, () => void copyLink(link))}
    </MenuGroup>

    <MenuGroup>{renderSearchItem(selection)}</MenuGroup>
  </>
);

export const MessageMenu = ({ message, target, onClose }: MessageMenuProps) => {
  const { guildId, viewer, channelAbilities } = useMessageContext();
  const { id, channel_id: channelId, content, pinned, sendState } = message;
  const channel = useChannel(channelId);
  const reactions = useMenuReactions(channel);
  const apps = useCommandsItem({ type: ApplicationCommandType.MESSAGE, targetId: id, channel });
  const quickReactions = reactions.filter(({ name }) => !NOT_QUICK.includes(name)).slice(0, QUICK_REACTIONS);
  const savedItems = useSavedItems(message, channelAbilities.canReadHistory);
  const { favoriteItem, detailsItem } = useExpressionItems(message, target);
  const isDeveloper = useDeveloperMode();
  const abilities = getAbilities(message, channelAbilities, viewer.userId);
  const copyId = ({ shiftKey }: { shiftKey: boolean }) => copy(shiftKey ? `${channelId}-${id}` : id);
  const hasReactions = (message.reactions?.length ?? 0) > 0;

  return (
    <Menu navId="message" aria-label={intl.string(t.MESSAGE_ACTIONS_MENU_LABEL)} onClose={onClose} onSelect={undefined}>
      {target && renderTargetItems(target)}

      <MenuGroup>
        {abilities.canReact && renderQuickReactions(message, quickReactions)}

        {abilities.canReact && (
          <MenuItem id="add-reaction" label={intl.string(t.ADD_REACTION)} action={() => openReactionPicker(id)}>
            {renderMoreReactions(message, reactions.slice(0, MORE_REACTIONS))}
          </MenuItem>
        )}

        {hasReactions && renderItem(t.VIEW_REACTIONS, ViewReactionIcon, () => void openReactions(message))}
      </MenuGroup>

      <MenuGroup>
        {abilities.canEdit && renderItem(t.EDIT_MESSAGE, PencilIcon, () => startEditing(channelId, id))}

        {abilities.canReply &&
          renderItem(t.MESSAGE_ACTION_REPLY, ArrowAngleLeftUpIcon, (event) => reply(message, event))}

        {abilities.canForward &&
          renderItem(t.MESSAGE_ACTION_FORWARD, ArrowAngleRightUpIcon, () => void openForward(message))}

        {abilities.canStartThread && renderItem(t.CREATE_THREAD, ThreadIcon, () => openNewThread(channelId, id))}
      </MenuGroup>

      <MenuGroup>
        {content && renderItem(t.COPY_TEXT, CopyIcon, () => copy(content))}

        {abilities.canPin &&
          renderItem(pinned ? t.UNPIN_MESSAGE : t.PIN_MESSAGE, PinIcon, (event) => togglePin(message, event))}

        {!sendState && savedItems}
        {apps}

        {sendState === 'failed' && (
          <MenuItem id="resend" label={intl.string(t.RESEND_MESSAGE)} action={() => retry(message)} />
        )}

        {!sendState && renderItem(t.MARK_UNREAD, ChatMarkUnreadIcon, () => void client.readStates.markUnread(message))}
        {!sendState && renderItem(t.COPY_MESSAGE_LINK, LinkIcon, () => copy(getChannelLink(guildId, channelId, id)))}
        {content && renderItem(t.SPEAK_MESSAGE, ChatSpeakIcon, () => speak(content))}
        {abilities.canEndPoll && renderItem(t.POLL_END_EARLY, ClockXIcon, () => void openEndPoll(message))}
      </MenuGroup>

      <MenuGroup>
        {hasReactions &&
          channelAbilities.canManageMessages &&
          renderItem(
            t.REMOVE_ALL_REACTIONS,
            ReactionMinusIcon,
            ({ shiftKey }) => {
              void (shiftKey
                ? client.messages.removeAllReactions(message)
                : messageModals.removeAllReactions.open({ message }));
            },
            true,
          )}

        {(abilities.canDelete || sendState === 'failed') &&
          renderItem(t.DELETE_MESSAGE, TrashIcon, (event) => remove(message, event), true)}

        {abilities.canForward &&
          message.author.id !== viewer.userId &&
          renderItem(t.REPORT_MESSAGE_MENU_OPTION, FlagIcon, () => void openReportMessage(message), true)}
      </MenuGroup>

      <MenuGroup>
        {detailsItem ?? (isDeveloper && !sendState && renderItem(t.COPY_ID_MESSAGE, IdIcon, copyId))}
      </MenuGroup>

      <MenuGroup>{favoriteItem}</MenuGroup>

      {target && !detailsItem && (
        <>
          <MenuGroup>{renderImageItems(target.image)}</MenuGroup>
          <MenuGroup>{renderLinkItems(target.link ?? target.image, { isDeveloper })}</MenuGroup>
        </>
      )}
    </Menu>
  );
};
