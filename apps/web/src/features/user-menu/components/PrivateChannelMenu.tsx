import { ChannelType, DIRECT_MESSAGES, getOverride, needsRead, type Channel, type User } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem, PinIcon, StarIcon } from 'discord-mana';
import { leaveConversation, openEditGroup, openInviteList } from '@/features/dms';
import { useInviteItem } from '@/features/user-menu/hooks/useInviteItem';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { renderAppsItem } from '@/features/user-menu/lib/renderAppsItem';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useChannel, useCurrentUser, useGuildSettings, useUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface MenuProps {
  channel: Channel;
  onClose: () => void;
}

/** The items that DMs and groups have in common. */
const useConversationItems = (channel: Channel) => {
  const { id, type } = channel;
  const settings = useGuildSettings(DIRECT_MESSAGES);
  const readState = useClientStore('readStates', ({ readStates }) => readStates[id]);
  const isDeveloper = useDeveloperMode();
  const name = useChannelName(channel);

  return {
    top: [
      <MenuGroup key="read">
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={!needsRead(channel, readState, undefined)}
          action={() => void client.channels.markRead(id)}
        />
      </MenuGroup>,

      <MenuGroup key="lists">
        <MenuItem id="pin" label="Pin" iconLeft={PinIcon} />
        <MenuItem id="favorite" label="Add to Favorites" iconLeft={StarIcon} />
      </MenuGroup>,
    ],

    mute: renderMuteItem({
      name: type === ChannelType.DM ? <strong>@{name}</strong> : 'Conversation',
      settings: getOverride(settings, id),
      onChange: (muted, duration) => void client.guilds.setChannelMuted(DIRECT_MESSAGES, id, muted, duration),
    }),

    copyId: isDeveloper && renderCopyItem('Copy Channel ID', id),
  };
};

const DirectMessageMenu = ({ channel, user, onClose }: MenuProps & { user: User }) => {
  const { top, mute, copyId } = useConversationItems(channel);
  const person = usePersonItems(user, null);
  const relationship = useRelationshipItems(user);
  const invite = useInviteItem(user, null);
  const isDeveloper = useDeveloperMode();

  return (
    <Menu navId="user-context" aria-label="User Settings Actions" onClose={onClose} onSelect={undefined}>
      {top}

      <MenuGroup>
        {person.profile}
        {person.call}
        {person.note}
        {relationship.friendNickname}
        <MenuItem id="close-dm" label="Close DM" action={() => void leaveConversation(channel)} />
      </MenuGroup>

      <MenuGroup>
        {renderAppsItem()}
        {invite}
        {relationship.friend}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>{mute}</MenuGroup>

      <MenuGroup>
        {isDeveloper && renderCopyItem('Copy User ID', user.id)}
        {copyId}
      </MenuGroup>
    </Menu>
  );
};

const GroupMenu = ({ channel, onClose }: MenuProps) => {
  const { top, mute, copyId } = useConversationItems(channel);
  const isOwner = useCurrentUser()?.id === channel.owner_id;

  return (
    <Menu navId="gdm-context" aria-label="Channel Actions" onClose={onClose} onSelect={undefined}>
      {top}

      <MenuGroup>
        {isOwner && <MenuItem id="instant-invites" label="Invites" action={() => void openInviteList(channel)} />}
        <MenuItem id="edit-gdm" label="Edit Group" action={() => void openEditGroup(channel)} />
      </MenuGroup>

      <MenuGroup>{mute}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="leave-channel"
          label="Leave Group"
          color="danger"
          action={() => void leaveConversation(channel)}
        />
      </MenuGroup>

      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};

interface PrivateChannelMenuProps {
  channelId: string;
  onClose: () => void;
}

/** What the user can do with a DM or group DM. Items without an action don't do anything yet. */
export const PrivateChannelMenu = ({ channelId, onClose }: PrivateChannelMenuProps) => {
  const channel = useChannel(channelId);
  const user = useUser(channel?.recipient_ids?.[0]);

  if (channel?.type === ChannelType.GroupDM) {
    return <GroupMenu channel={channel} onClose={onClose} />;
  }

  return channel && user ? <DirectMessageMenu channel={channel} user={user} onClose={onClose} /> : null;
};
