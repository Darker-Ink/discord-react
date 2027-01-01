import { intl, t } from '@discord/i18n';
import { InlineNotice, Stack, Switch } from 'discord-mana';
import { openSettings } from '@/features/settings';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useMfaRequirement } from '@/features/server-settings/pages/safety/hooks/useMfaRequirement';

export const MfaSwitch = () => {
  const { isOn, isOwner, hasMfa, canChange, change } = useMfaRequirement(useOpenGuild());

  return (
    <Stack gap={12}>
      <Switch
        label={intl.string(t.GUILD_SETTINGS_REQ_MFA_LABEL)}
        description={intl.string(t.GUILD_SETTINGS_REQ_MFA_BODY)}
        checked={isOn}
        disabled={!canChange}
        onChange={change}
      />

      {isOwner && !hasMfa && (
        <InlineNotice
          type="info"
          role="none"
          message={intl.format(t.GUILD_SETTINGS_REQ_MFA_TOOLTIP, { onClick: () => openSettings('account_panel') })}
        />
      )}
    </Stack>
  );
};
