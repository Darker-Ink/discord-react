import type { Guild } from '@discord/core';
import { t } from '@discord/i18n';
import { BoostGemIcon, getRoleColorString } from 'discord-mana';
import { TagPreviewMessage } from '@/features/guilds/components/AdoptTagModal/TagPreview';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser, useMember } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import styles from './BoosterExample.module.css';

/** How the user's name would look with the role that the server's boosters get. */
export const BoosterExample = ({ guild }: { guild: Guild }) => {
  const user = useCurrentUser();
  const member = useMember(guild.id, user?.id);
  const role = Object.values(guild.roles).find(({ tags }) => tags?.premium_subscriber !== undefined);

  if (!user || !role) {
    return null;
  }

  return (
    <div className={styles.example}>
      <TagPreviewMessage
        avatar={<UserAvatar user={user} size="SIZE_40" />}
        name={getDisplayName(user, member ?? undefined)}
        color={getRoleColorString(role) ?? undefined}
        decoration={<BoostGemIcon size="custom" width={14} height={14} color="var(--guild-boosting-pink-refresh)" />}
        content={t.GUILD_ROLE_SUBSCRIPTION_SETUP_FLAIR_PREVIEW_MESSAGE_TEXT}
      />
    </div>
  );
};
