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
      label="Community Activity Alerts"
      description="Receive notifications for DM or join activity that exceeds usual numbers for your server."
    >
      <Stack gap={16}>
        <Switch
          label="In-app alerts"
          description="A global bar that appears across the top of Discord when you are using it, regardless of what channel or server you're in at the time."
          checked={current.inApp}
          onChange={(inApp) => update({ inApp })}
        />

        <Switch
          label="Push notifications"
          description="Sends to mobile or desktop devices when you are not using Discord."
          checked={current.push}
          onChange={(push) => update({ push })}
        />
      </Stack>
    </Field>
  );
};
