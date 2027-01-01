import { RelationshipType } from '@discord/core';
import type { ModalRenderProps } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { useRecipients } from '@/features/dms/hooks/useRecipients';
import type { GroupSummary } from '@/features/dms/lib/groups';
import type { Conversation } from '@/features/dms/lib/startConversation';
import { setFriendsTab } from '@/features/friends/lib/friendsTab';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { AddFriendsFirstModal } from './AddFriendsFirstModal';
import { AddToGroupModal } from './AddToGroupModal';

interface ConversationModalProps extends ModalRenderProps {
  conversation?: Conversation;
  groups: GroupSummary[];
}

/** `AddToGroupModal` with the user's friends and servers. It finds more members while they search. */
export const ConversationModal = ({ conversation, groups, ...props }: ConversationModalProps) => {
  const { friends, serverMembers, guildIds } = useRecipients();

  const other = conversation?.isGroup === false ? conversation.recipients[0] : undefined;
  const relationship = useClientStore('relationships', (state) => other && state.relationships[other.id]?.type);
  const isStranger = other !== undefined && relationship !== RelationshipType.Friend;
  const hasGuilds = guildIds.length > 0;

  if (!hasGuilds && (friends.length === 0 || isStranger)) {
    return (
      <AddFriendsFirstModal
        {...props}
        conversation={conversation}
        hasSentRequest={relationship === RelationshipType.OutgoingRequest}
        onSendRequest={(username) => void client.relationships.addByUsername(username, { location: 'Group DM' })}
        onAddFriends={() => {
          setFriendsTab('add');
          navigate(getChannelPath(null));
        }}
      />
    );
  }

  return (
    <AddToGroupModal
      {...props}
      conversation={conversation}
      groups={groups}
      friends={friends}
      serverMembers={hasGuilds ? serverMembers : undefined}
      onSearch={(query) => client.members.find(guildIds, query)}
      onOpenConversation={(channelId) => navigate(getChannelPath(null, channelId))}
    />
  );
};
