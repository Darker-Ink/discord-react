import { isBlocked, isBlockedOrIgnored, Permissions, type Message } from '@discord/core';
import { MessageType } from 'discord-mana';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';
import { isSpammer } from '@/shared/lib/isSpammer';

/**
 * Goes to a message with `jump`, unless the user doesn't want to see its author, which it says then. It also warns about
 * people who send spam, and only who can do something about that may still go there.
 */
export const askBeforeJump = ({ author, type, channel_id: channelId }: Message, jump: () => void) => {
  const relationships = client.stores.relationships.getState();

  if (isBlockedOrIgnored(relationships, author.id)) {
    void (isBlocked(relationships, author.id) ? messageModals.jumpToBlocked : messageModals.jumpToIgnored).open({
      author,
    });

    return;
  }

  if (!isSpammer(author.id) || type === MessageType.AutoModerationAction) {
    jump();

    return;
  }

  const isPrivate = !client.stores.channels.getState().channels[channelId]?.guild_id;

  if (isPrivate || getPermissions(channelId).can(Permissions.ModerateMembers)) {
    void messageModals.jumpToSpammer.open({ author, onJump: jump });
  } else {
    void messageModals.hiddenSpammer.open({ author });
  }
};
