import { GuildFeature, hasGuildFeature, PowerupSku, type Guild, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, ImagePlusIcon, RoleIcon, Text, useRoleIcon } from 'discord-mana';
import { UnlockMark, useUnlock } from '@/features/boosts';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { changeRole } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import styles from './RoleIconField.module.css';

interface RoleIconFieldProps {
  guild: Guild;
  role: Role;
  disabled: boolean;
}

export const RoleIconField = ({ guild, role, disabled }: RoleIconFieldProps) => {
  const icon = useRoleIcon({ role, guild, size: 32 });
  const emojiGuilds = useEmojiGuilds();
  const isUnlocked = hasGuildFeature(guild, GuildFeature.RoleIcons);

  const unlock = useUnlock(guild.id, PowerupSku.Level2);

  const choose = () => {
    void serverSettingsModals.roleIcon.open({
      guildId: guild.id,
      emojiGuilds,
      onSelect: (next) => changeRole(role, next),
    });
  };

  return (
    <>
      <div className={styles.title}>
        <Text variant="body-md/medium" color="text-strong">
          {intl.string(t.FORM_LABEL_ROLE_ICON)}
        </Text>

        <UnlockMark
          guildId={guild.id}
          isUnlocked={isUnlocked}
          skuId={PowerupSku.Level2}
          level={t.PREMIUM_GUILD_TIER_2_SHORT}
        />
      </div>

      <Text variant="body-sm/normal" color="text-default" className={styles.description}>
        {intl.string(t.ROLE_ICON_HELP)}
      </Text>

      <div className={styles.icon}>
        <div className={styles.preview}>
          {icon ? (
            <RoleIcon {...icon} className={styles.image} enableTooltip={false} />
          ) : (
            <ImagePlusIcon size="md" color="currentColor" />
          )}
        </div>

        <Button
          text={intl.string(t.ROLE_ICON_CHOOSE_IMAGE)}
          disabled={disabled}
          onClick={isUnlocked ? choose : unlock}
        />

        {icon && (
          <Button
            variant="critical-secondary"
            text={intl.string(t.REMOVE_ICON)}
            disabled={disabled}
            onClick={() => changeRole(role, { icon: null, unicode_emoji: null })}
          />
        )}
      </div>
    </>
  );
};
