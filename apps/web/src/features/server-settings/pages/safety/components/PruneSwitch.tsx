import { intl, t } from '@discord/i18n';
import { Switch } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { usePruneRestriction } from '@/features/server-settings/pages/safety/hooks/usePruneRestriction';

export const PruneSwitch = () => {
  const { isOn, canChange, change } = usePruneRestriction(useOpenGuild());

  return (
    <Switch
      label={intl.string(t.GUILD_SETTINGS_SAFETY_PRUNE_ADMIN_TITLE)}
      description={intl.string(t.GUILD_SETTINGS_SAFETY_PRUNE_ADMIN_DESCRIPTION)}
      checked={isOn}
      disabled={!canChange}
      onChange={(next) => void change(next)}
    />
  );
};
