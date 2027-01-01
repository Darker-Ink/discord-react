import type { GuildProfile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, GuildTagChip, Text } from 'discord-mana';
import { useState } from 'react';
import { TagPreviewMessage } from '@/features/guilds/components/AdoptTagModal/TagPreview';
import { toBadgeValue, toTagValues } from '@/features/server-settings/pages/tag/lib/tagValues';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import styles from './AdoptTag.module.css';

/** Puts the saved tag next to the user's own name. */
export const AdoptTag = ({ profile }: { profile: GuildProfile }) => {
  const user = useClientStore('currentUser', (state) => state.user);
  const member = useClientStore('members', ({ members }) => user && members[profile.id]?.[user.id]);
  const [isAdopting, setIsAdopting] = useState(false);

  if (!user) {
    return null;
  }

  const own = user.primary_guild;
  const isAdopted = own?.identity_guild_id === profile.id && own.identity_enabled === true;

  const adopt = async () => {
    setIsAdopting(true);

    try {
      await client.account.setServerTag(profile.id);
    } finally {
      setIsAdopting(false);
    }
  };

  return (
    <div className={styles.box}>
      <Text className={styles.section} variant="body-xs/medium" color="text-muted">
        {intl.string(isAdopted ? t.GUILD_SETTINGS_TAGS_NOTICE_ADOPTED : t.GUILD_SETTINGS_TAGS_NOTICE_NOT_ADOPTED)}
      </Text>

      <div className={styles.divider} />

      <div className={clsx(styles.section, styles.body)}>
        <TagPreviewMessage
          avatar={<UserAvatar user={user} size="SIZE_40" />}
          name={getDisplayName(user, member ?? undefined)}
          decoration={
            <GuildTagChip
              guildId={profile.id}
              guildTag={profile.tag ?? ''}
              guildBadge={toBadgeValue(toTagValues(profile))}
              inline={false}
            />
          }
          content={t.GUILD_ROLE_SUBSCRIPTION_SETUP_FLAIR_PREVIEW_MESSAGE_TEXT}
        />

        <Button
          variant="primary"
          fullWidth
          text={intl.string(t.GUILD_PROFILE_CTA_ADOPT_TAG)}
          disabled={isAdopted}
          loading={isAdopting}
          onClick={() => void adopt().catch(() => undefined)}
        />
      </div>
    </div>
  );
};
