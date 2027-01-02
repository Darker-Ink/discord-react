import { ChannelType, DIRECT_MESSAGES, getOverride, isFavorited, type Channel, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandType, Menu, MenuGroup, MenuItem, PinIcon } from 'discord-mana';
import { leaveConversation, openEditGroup, openInviteList } from '@/features/dms';
import { useSpotifyItems } from '@/features/spotify';
import { useIsInFavorites } from '@/features/channel-list/lib/listPlace';
import { useFavoriteItems } from '@/features/favorites/hooks/useFavoriteItems';
import { usePlaceItems } from '@/features/favorites/hooks/usePlaceItems';
import { useCommandsItem } from '@/features/commands';
import { useInviteItem } from '@/features/user-menu/hooks/useInviteItem';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useChannel, useCurrentUser, useGuildSettings, useUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface MenuProps {
  channel: Channel;
  onClose: () => void;
}

/** The items that DMs and groups have in common. */
const useConversationItems = (channel: Channel) => {
  const { id, type } = channel;
  const settings = useGuildSettings(DIRECT_MESSAGES);

  const isUnread = useClientStore('readStates', ({ readStates }) => {
    return client.unreads.needsRead(channel, readStates.get(id));
  });

  const name = useChannelName(channel);
  const favorite = useFavoriteItems(channel);
  const place = usePlaceItems(channel);
  const isInFavorites = useIsInFavorites();
  const isPinned = isFavorited(id, settings);

  const lists = (
    <MenuGroup key="lists">
      {!isInFavorites && (
        <MenuItem
          id="pin"
          label={intl.string(isPinned ? t.UNPIN : t.PIN)}
          iconLeft={PinIcon}
          action={() => void client.guilds.setChannelPinned(DIRECT_MESSAGES, id, !isPinned)}
        />
      )}

      {favorite.add}
    </MenuGroup>
  );

  return {
    top: [
      <MenuGroup key="read">
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={!isUnread}
          action={() => void client.readStates.markRead(id)}
        />
      </MenuGroup>,

      <MenuGroup key="place">
        {place.move}
        {place.nickname}
      </MenuGroup>,

      lists,
    ],

    lists,

    mute: renderMuteItem({
      target: type === ChannelType.DM ? { name: `@${name}` } : 'conversation',
      settings: getOverride(settings, id),
      onChange: (muted, duration) => void client.guilds.setChannelMuted(DIRECT_MESSAGES, id, muted, duration),
    }),

    isInFavorites,
    removeFavorite: favorite.remove,

    copyId: useCopyIdItem(intl.string(t.COPY_ID_CHANNEL), id),
  };
};

const DirectMessageMenu = ({ channel, user, onClose }: MenuProps & { user: User }) => {
  const { top, lists, mute, removeFavorite, copyId, isInFavorites } = useConversationItems(channel);
  const person = usePersonItems(user, null);
  const relationship = useRelationshipItems(user);
  const invite = useInviteItem(user, null);
  const spotify = useSpotifyItems(user, channel.id);
  const apps = useCommandsItem({ type: ApplicationCommandType.USER, targetId: user.id, channel });
  const copyUserId = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);

  const close = (
    <MenuItem id="close-dm" label={intl.string(t.CLOSE_DM)} action={() => void leaveConversation(channel)} />
  );

  // Nobody can be blocked or called there.
  if (user.system && !isInFavorites) {
    return (
      <Menu
        navId="user-context"
        aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
        onClose={onClose}
        onSelect={undefined}
      >
        {lists}
        <MenuGroup>{close}</MenuGroup>
        <MenuGroup>{removeFavorite}</MenuGroup>

        <MenuGroup>
          {copyUserId}
          {copyId}
        </MenuGroup>
      </Menu>
    );
  }

  // Everything that isn't about the favorite is in the list of DMs.
  if (isInFavorites) {
    return (
      <Menu
        navId="user-context"
        aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
        onClose={onClose}
        onSelect={undefined}
      >
        {top}
        <MenuGroup>{relationship.friendNickname}</MenuGroup>
        <MenuGroup>{person.call}</MenuGroup>
        <MenuGroup>{mute}</MenuGroup>
        <MenuGroup>{removeFavorite}</MenuGroup>

        <MenuGroup>
          {copyUserId}
          {copyId}
        </MenuGroup>
      </Menu>
    );
  }

  return (
    <Menu
      navId="user-context"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      {top}

      <MenuGroup>
        {person.profile}
        {person.call}
        {person.note}
        {relationship.friendNickname}
        {close}
      </MenuGroup>

      <MenuGroup>{spotify.listenInvite}</MenuGroup>
      <MenuGroup>{spotify.music}</MenuGroup>

      <MenuGroup>
        {apps}
        {invite}
        {relationship.friend}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>{mute}</MenuGroup>
      <MenuGroup>{removeFavorite}</MenuGroup>

      <MenuGroup>
        {copyUserId}
        {copyId}
      </MenuGroup>
    </Menu>
  );
};

const GroupMenu = ({ channel, onClose }: MenuProps) => {
  const { top, mute, removeFavorite, copyId, isInFavorites } = useConversationItems(channel);
  const isOwner = useCurrentUser()?.id === channel.owner_id;

  return (
    <Menu
      navId="gdm-context"
      aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      {top}

      <MenuGroup>
        {isOwner && (
          <MenuItem
            id="instant-invites"
            label={intl.string(t.INSTANT_INVITES)}
            action={() => void openInviteList(channel)}
          />
        )}

        <MenuItem id="edit-gdm" label={intl.string(t.EDIT_GDM)} action={() => void openEditGroup(channel)} />
      </MenuGroup>

      <MenuGroup>{mute}</MenuGroup>

      <MenuGroup>
        {removeFavorite}

        {!isInFavorites && (
          <MenuItem
            id="leave-channel"
            label={intl.string(t.LEAVE_GROUP_DM)}
            color="danger"
            action={() => void leaveConversation(channel)}
          />
        )}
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
