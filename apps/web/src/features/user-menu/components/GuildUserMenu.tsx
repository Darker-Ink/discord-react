import type { User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Menu, MenuGroup } from 'discord-mana';
import { useInviteItem } from '@/features/user-menu/hooks/useInviteItem';
import { useMentionItem } from '@/features/user-menu/hooks/useMentionItem';
import { useModerationItems } from '@/features/user-menu/hooks/useModerationItems';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { renderAppsItem } from '@/features/user-menu/lib/renderAppsItem';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface GuildUserMenuProps {
  user: User;
  guildId: string;
  onClose: () => void;
}

/** What the user can do with someone in a server. */
export const GuildUserMenu = ({ user, guildId, onClose }: GuildUserMenuProps) => {
  const person = usePersonItems(user, guildId);
  const relationship = useRelationshipItems(user);
  const moderation = useModerationItems(user, guildId);
  const mention = useMentionItem(user);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);
  const invite = useInviteItem(user, guildId);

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

      <MenuGroup>
        {moderation.nickname}
        {renderAppsItem()}
        {invite}
        {relationship.friend}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>{moderation.roles}</MenuGroup>

      <MenuGroup>
        {moderation.modView}
        {moderation.verify}
        {moderation.timeout}
        {moderation.kick}
        {moderation.ban}
      </MenuGroup>

      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};
