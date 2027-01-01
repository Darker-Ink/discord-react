import { GuildVisibility } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, Button, getGuildProfileRecord, GuildProfile, Switch, Text } from 'discord-mana';
import { useGuildProfile } from '@/features/server-settings/hooks/useGuildProfile';
import { goToPage } from '@/features/server-settings/lib/goToPage';
import { useAccess } from '@/features/server-settings/pages/access/hooks/useAccess';
import { accessDraft } from '@/features/server-settings/pages/access/lib/accessValues';
import styles from './ProfileApplying.module.css';

/** Lets people apply from the server's profile, next to how its button looks then. */
export const ProfileApplying = () => {
  const {
    guild,
    values: { hasProfileButton },
  } = useAccess();

  const profile = useGuildProfile(guild.id)?.value;

  const isPrivate =
    profile?.visibility !== GuildVisibility.Public && profile?.visibility !== GuildVisibility.PublicWithRecruitment;

  return (
    <div className={styles.columns}>
      <div className={styles.column}>
        <Switch
          label={intl.string(t.JOIN_RULES_RECRUITMENT_LABEL)}
          checked={hasProfileButton}
          disabled={isPrivate}
          onChange={(checked) => accessDraft.change({ hasProfileButton: checked })}
        />

        <Text variant="body-sm/normal" color="text-subtle">
          {intl.string(t.JOIN_RULES_RECRUITMENT_DESCRIPTION)}
        </Text>

        {isPrivate && (
          <Text variant="body-xs/normal" color="text-muted">
            {intl.format(t.JOIN_RULES_RECRUITMENT_DISABLED_DESCRIPTION, {
              profileLink: (children, key) => (
                <Anchor key={key} onClick={() => goToPage('profile')}>
                  {children}
                </Anchor>
              ),
            })}
          </Text>
        )}
      </div>

      <div className={styles.column}>
        <div className={styles.preview} inert>
          {profile && (
            <GuildProfile
              className={styles.card}
              profile={getGuildProfileRecord(profile as Parameters<typeof getGuildProfileRecord>[0])}
              CTAOverride={
                <Button variant="active" size="sm" text={intl.string(t.GUILD_PROFILE_CTA_APPLY_TO_JOIN)} fullWidth />
              }
              disableGuildNameClick
            />
          )}
        </div>
      </div>
    </div>
  );
};
