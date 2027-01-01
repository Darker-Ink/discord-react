import { intl, t } from '@discord/i18n';
import { Switch, Tooltip } from 'discord-mana';
import { SafetyCard } from './SafetyCard';
import { SafetyItem } from './SafetyItem';

interface AlwaysOnCardProps {
  title: string;
  description?: string;
}

/** What Discord does for every server. */
export const AlwaysOnCard = ({ title, description }: AlwaysOnCardProps) => (
  <SafetyCard>
    <SafetyItem
      title={title}
      description={description}
      control={
        <Tooltip text={intl.string(t.GUILD_SETTINGS_SAFETY_ON_BY_DEFAULT)}>
          <div>
            <Switch label={title} hideLabel checked disabled />
          </div>
        </Tooltip>
      }
    />
  </SafetyCard>
);
