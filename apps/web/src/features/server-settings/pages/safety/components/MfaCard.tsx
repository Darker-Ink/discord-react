import { GuildFeature } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Switch, Tooltip } from 'discord-mana';
import { openSettings } from '@/features/settings';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useMfaRequirement } from '@/features/server-settings/pages/safety/hooks/useMfaRequirement';
import { SafetyCard } from './SafetyCard';
import { SafetyItem } from './SafetyItem';

export const MfaCard = () => {
  const guild = useOpenGuild();
  const { isOn, isOwner, canChange, change } = useMfaRequirement(guild);

  const title = intl.string(t.GUILD_SETTINGS_REQ_MFA_LABEL);
  const isDiscoverable = guild.features.includes(GuildFeature.Discoverable);
  const isLocked = !canChange || (isOn && isDiscoverable);

  const getHint = () => {
    return isOwner
      ? intl.format(t.GUILD_SETTINGS_SAFETY_MFA_OWNER_DETAIL, { settingsHook: () => openSettings('account_panel') })
      : intl.string(t.GUILD_SETTINGS_SAFETY_MFA_NON_OWNER_DETAIL);
  };

  const getLockReason = () => {
    if (isDiscoverable) {
      return intl.string(t.GUILD_SETTINGS_SAFETY_MFA_DISCOVERABLE_DISABLED_TOOLTIP);
    }

    return intl.string(
      isOwner ? t.GUILD_SETTINGS_SAFETY_MFA_OWNER_TOOLTIP : t.GUILD_SETTINGS_SAFETY_MFA_NON_OWNER_TOOLTIP,
    );
  };

  return (
    <SafetyCard>
      <SafetyItem
        title={title}
        description={
          <>
            {intl.string(t.GUILD_SETTINGS_SAFETY_MFA_BODY)} {!canChange && getHint()}
          </>
        }
        control={
          <Tooltip text={isLocked ? getLockReason() : null}>
            <div>
              <Switch label={title} hideLabel checked={isOn} disabled={isLocked} onChange={change} />
            </div>
          </Tooltip>
        }
      />
    </SafetyCard>
  );
};
