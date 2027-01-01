import { intl, t } from '@discord/i18n';
import { Switch } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { usePruneRestriction } from '@/features/server-settings/pages/safety/hooks/usePruneRestriction';
import { SafetyCard } from './SafetyCard';
import { SafetyItem } from './SafetyItem';

export const PruneCard = () => {
  const { isOn, canChange, change } = usePruneRestriction(useOpenGuild());
  const title = intl.string(t.GUILD_SETTINGS_SAFETY_PRUNE_ADMIN_TITLE);

  return (
    <SafetyCard>
      <SafetyItem
        title={title}
        description={intl.string(t.GUILD_SETTINGS_SAFETY_PRUNE_ADMIN_DESCRIPTION)}
        control={
          <Switch label={title} hideLabel checked={isOn} disabled={!canChange} onChange={(next) => void change(next)} />
        }
      />
    </SafetyCard>
  );
};
