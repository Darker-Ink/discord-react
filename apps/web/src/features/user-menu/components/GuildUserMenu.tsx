import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useSpotifyItems } from '@/features/spotify';
import type { CallItems } from '@/features/user-menu/lib/types';
import { useInviteItem } from '@/features/user-menu/hooks/useInviteItem';
import { useMentionItem } from '@/features/user-menu/hooks/useMentionItem';
import { useModerationItems } from '@/features/user-menu/hooks/useModerationItems';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { useVoiceItems } from '@/features/user-menu/hooks/useVoiceItems';
import { renderAppsItem } from '@/features/user-menu/lib/renderAppsItem';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface GuildUserMenuProps {
  user: User;
  guildId: string;
  channelId?: string | null;

  /** What's about the call, when it's opened from one. */
  callItems?: CallItems;

  onClose: () => void;
}

/** What the user can do with someone in a server. */
export const GuildUserMenu = ({ user, guildId, channelId, callItems, onClose }: GuildUserMenuProps) => {
  const person = usePersonItems(user, guildId);
  const relationship = useRelationshipItems(user);
  const moderation = useModerationItems(user, guildId);
  const mention = useMentionItem(user);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);
  const invite = useInviteItem(user, guildId);
  const voice = useVoiceItems(user, guildId, channelId);
  const spotify = useSpotifyItems(user, channelId);

  return (
    <Menu
      navId="user-context"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>{voice.speaker}</MenuGroup>

      <MenuGroup>
        {person.profile}
        {mention}
        {person.message}
        {person.call}
        {person.note}
        {relationship.friendNickname}
      </MenuGroup>

      <MenuGroup>{voice.volume}</MenuGroup>
      <MenuGroup>{spotify.listenInvite}</MenuGroup>
      <MenuGroup>{spotify.music}</MenuGroup>

      <MenuGroup>
        {voice.sound}
        {callItems?.focus}
        {moderation.nickname}
        {renderAppsItem()}
        {invite}
        {relationship.friend}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>
        {moderation.roles}
        {voice.move}
      </MenuGroup>

      <MenuGroup>{callItems?.view}</MenuGroup>

      <MenuGroup>
        {moderation.modView}
        {voice.audience}
        {voice.serverMute}
        {voice.serverDeafen}
        {voice.disconnect}
        {moderation.verify}
        {moderation.timeout}
        {moderation.kick}
        {moderation.ban}
      </MenuGroup>

      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};
