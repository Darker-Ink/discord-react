import type { Channel, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandType, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useSpotifyItems } from '@/features/spotify';
import type { CallItems } from '@/features/user-menu/lib/types';
import { inviteModals } from '@/features/invites/modals';
import { useCommandsItem } from '@/features/commands';
import { useInviteItem } from '@/features/user-menu/hooks/useInviteItem';
import { useMentionItem } from '@/features/user-menu/hooks/useMentionItem';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { useVoiceItems } from '@/features/user-menu/hooks/useVoiceItems';
import { renderVerificationItem } from '@/features/voice';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { client } from '@/shared/lib/client';

interface GroupUserMenuProps {
  user: User;

  /** Missing outside of a group, like for someone in the friends list. */
  channel?: Channel;

  /** What's about the call, when it's opened from one. */
  callItems?: CallItems;

  onClose: () => void;
}

/** What the user can do with someone in a DM or group. */
export const GroupUserMenu = ({ user, channel, callItems, onClose }: GroupUserMenuProps) => {
  const person = usePersonItems(user, null);
  const relationship = useRelationshipItems(user);
  const mention = useMentionItem(user);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);
  const invite = useInviteItem(user, null);
  const currentUser = useCurrentUser();
  const voice = useVoiceItems(user, null, channel?.id);
  const spotify = useSpotifyItems(user, channel?.id);
  const apps = useCommandsItem({ type: ApplicationCommandType.USER, targetId: user.id, channel });

  const isManaging =
    channel && currentUser?.id === channel.owner_id && channel.recipient_ids?.includes(user.id) === true;

  return (
    <Menu
      navId="user-context"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {person.profile}
        {mention}
        {person.message}
        {person.call}
        {person.note}
        {relationship.friendNickname}
      </MenuGroup>

      {isManaging && (
        <MenuGroup>
          <MenuItem
            id="remove"
            label={intl.string(t.REMOVE_FROM_GROUP)}
            color="danger"
            action={() => void client.privateChannels.removeRecipient(channel.id, user.id)}
          />

          <MenuItem
            id="make-dm-owner"
            label={intl.string(t.CHANGE_DM_OWNER)}
            color="danger"
            action={() => {
              void inviteModals.transferGroup.open({ channelId: channel.id, owner: currentUser!, newOwner: user });
            }}
          />
        </MenuGroup>
      )}

      <MenuGroup>{callItems?.view}</MenuGroup>
      <MenuGroup>{voice.volume}</MenuGroup>
      <MenuGroup>{spotify.listenInvite}</MenuGroup>
      <MenuGroup>{spotify.music}</MenuGroup>

      <MenuGroup>
        {voice.mute}
        {voice.isVerifiable && renderVerificationItem(user)}
        {voice.sound}
        {callItems?.focus}
        {apps}
        {invite}
        {relationship.friend}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};
