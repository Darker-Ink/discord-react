import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { Field, Stack, Switch } from 'discord-mana';

export interface RaidAlertSettings {
  inApp: boolean;
  push: boolean;
}

interface RaidAlertSectionProps {
  settings: RaidAlertSettings;
  onChange?: (settings: RaidAlertSettings) => unknown;
}

export const RaidAlertSection = ({ settings, onChange }: RaidAlertSectionProps) => {
  const [current, setCurrent] = useState(settings);

  const update = (changes: Partial<RaidAlertSettings>) => {
    const next = { ...current, ...changes };

    setCurrent(next);
    onChange?.(next);
  };

  return (
    <Field
      label={intl.string(t.GUILD_COMMUNITY_ALERTS_HEADER)}
      description={intl.string(t.GUILD_COMMUNITY_ALERTS_DESCRIPTION)}
    >
      <Stack gap={4}>
        <Switch
          label={intl.string(t.GUILD_COMMUNITY_ALERTS_NAG_HEADER)}
          description={intl.string(t.GUILD_COMMUNITY_ALERTS_NAG_DESCRIPTION)}
          checked={current.inApp}
          onChange={(inApp) => update({ inApp })}
        />

        <Switch
          label={intl.string(t.GUILD_COMMUNITY_ALERTS_PUSH_HEADER)}
          description={intl.string(t.GUILD_COMMUNITY_ALERTS_PUSH_DESCRIPTION)}
          checked={current.push}
          onChange={(push) => update({ push })}
        />
      </Stack>
    </Field>
  );
};
