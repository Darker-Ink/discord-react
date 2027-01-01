import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { messages } from '@discord/settings';
import { NewUserIcon, Tooltip } from 'discord-mana';
import { isNewMember } from '@/features/messages/lib/isNewMember';
import { useMember } from '@/shared/hooks/useEntities';
import styles from './NewMemberBadge.module.css';

interface NewMemberBadgeProps {
  user: User;
  guildId: string | null;
}

/** After the name of someone who joined this week. */
export const NewMemberBadge = ({ user, guildId }: NewMemberBadgeProps) => {
  const isShown = messages.use('newMemberBadges');
  const member = useMember(guildId, user.id);

  if (!isShown || !guildId || !member || user.bot || !isNewMember(guildId, member)) {
    return null;
  }

  return (
    <Tooltip text={intl.string(t.NEW_MEMBER_BADGE_TOOLTIP_TEXT)}>
      <div className={styles.badge}>
        <NewUserIcon size="custom" color="currentColor" width={20} height={20} />
      </div>
    </Tooltip>
  );
};
