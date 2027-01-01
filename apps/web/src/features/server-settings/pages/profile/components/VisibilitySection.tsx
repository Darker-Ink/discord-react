import { GuildFeature, GuildVisibility } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Anchor, GuildProfilePrivate, Switch, Text } from 'discord-mana';
import { goToPage } from '@/features/server-settings/lib/goToPage';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';
import styles from './VisibilitySection.module.css';

export const VisibilitySection = ({ profile, values, disabled }: ProfileSectionProps) => {
  const isPrivate =
    values.visibility !== GuildVisibility.Public && values.visibility !== GuildVisibility.PublicWithRecruitment;

  const isDiscoverable = profile.features?.includes(GuildFeature.Discoverable) ?? false;

  const openVisibility =
    profile.visibility === GuildVisibility.PublicWithRecruitment ? profile.visibility : GuildVisibility.Public;

  return (
    <div className={styles.columns}>
      <div className={styles.column}>
        <Switch
          label={intl.string(t.GUILD_PROFILE_SETTINGS_VISIBILITY_LABEL)}
          description={intl.string(t.GUILD_PROFILE_SETTINGS_VISIBILITY_DESCRIPTION_1)}
          checked={isPrivate}
          disabled={isDiscoverable || disabled}
          onChange={() => profileDraft.change({ visibility: isPrivate ? openVisibility : GuildVisibility.Restricted })}
        />

        {isDiscoverable && (
          <Text variant="body-xs/normal" color="text-muted">
            {intl.format(t.GUILD_PROFILE_SETTINGS_VISIBILITY_DISCOVERABLE_DESCRIPTION, {
              accessLink: (children, key) => (
                <Anchor key={key} onClick={() => goToPage('access')}>
                  {children}
                </Anchor>
              ),
            })}
          </Text>
        )}
      </div>

      <div className={clsx(styles.column, !isPrivate && styles.off)} aria-hidden={!isPrivate}>
        <GuildProfilePrivate guildId={profile.id} name={null} />
      </div>
    </div>
  );
};
