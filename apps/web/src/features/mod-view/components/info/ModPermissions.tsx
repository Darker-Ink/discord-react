import type { Guild, Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallRightIcon, Clickable, ShieldLockIcon, Text } from 'discord-mana';
import { useGrantedPermissions } from '@/features/mod-view/hooks/useGrantedPermissions';
import { showModViewPage } from '@/features/mod-view/lib/modViews';
import styles from './ModPermissions.module.css';

/** What someone can do that others can't, with a way to everything they can do. */
export const ModPermissions = ({ guild, member }: { guild: Guild; member: Member }) => {
  const permissions = useGrantedPermissions(guild, member);
  const forModerators = permissions.filter(({ isForModerators }) => isForModerators);

  return (
    <section>
      <div className={styles.header}>
        <Text variant="body-md/medium" color="text-strong">
          {intl.string(t.GUILD_MEMBER_MOD_VIEW_MOD_PERMSSISONS_TITLE)}
        </Text>

        <Clickable className={styles.all} onClick={() => showModViewPage(guild.id, { type: 'permissions' })}>
          <Text variant="body-sm/medium" color="interactive-text-default">
            {intl.format(t.GUILD_MEMBER_MOD_VIEW_VIEW_ALL_PERMISSIONS, { count: permissions.length })}
          </Text>

          <ChevronSmallRightIcon size="custom" width={16} height={16} />
        </Clickable>
      </div>

      <div className={styles.permissions}>
        {forModerators.length === 0 && (
          <div className={styles.permission}>
            <Text variant="body-sm/normal" color="text-feedback-positive">
              {intl.string(t.GUILD_MEMBER_MOD_VIEW_MOD_NO_MOD_PERMS_FOUND)}
            </Text>
          </div>
        )}

        {forModerators.map(({ id, title, isElevated }) => (
          <div key={id} className={clsx(styles.permission, isElevated && styles.elevated)}>
            {isElevated && <ShieldLockIcon size="custom" width={16} height={16} color="var(--text-brand)" />}

            <Text variant="body-xs/medium" color="interactive-text-default">
              {title}
            </Text>
          </div>
        ))}
      </div>
    </section>
  );
};
