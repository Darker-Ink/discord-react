import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import type { ReactNode } from 'react';
import { useModerationItems } from '@/features/user-menu/hooks/useModerationItems';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { useTransferItem } from '@/features/user-menu/hooks/useTransferItem';
import { useVoiceItems } from '@/features/user-menu/hooks/useVoiceItems';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useMember } from '@/shared/hooks/useEntities';

interface ModerationMenuProps {
  user: User;
  guildId: string;
  onClose: () => void;

  /** What to do with the AutoMod alert that it was opened from. */
  alertItem?: ReactNode;
}

/** What moderators can do with someone from a list of members. */
export const ModerationMenu = ({ user, guildId, onClose, alertItem }: ModerationMenuProps) => {
  const member = useMember(guildId, user.id);
  const person = usePersonItems(user, guildId);
  const relationship = useRelationshipItems(user);
  const moderation = useModerationItems(user, guildId);
  const voice = useVoiceItems(user, guildId, null);
  const transfer = useTransferItem(user, guildId);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);

  return (
    <Menu
      navId="user-context"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {person.profile}
        {person.message}
      </MenuGroup>

      <MenuGroup>
        {moderation.nickname}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>
        {moderation.roles}
        {moderation.modView}
        {member && voice.serverMute}
        {member && voice.serverDeafen}
        {member && voice.disconnect}
        {moderation.verify}
        {moderation.timeout}
        {moderation.kick}
        {moderation.ban}
        {member && voice.move}
      </MenuGroup>

      {alertItem}
      <MenuGroup>{transfer}</MenuGroup>
      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};
