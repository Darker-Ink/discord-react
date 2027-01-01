import { getText } from '@discord-react/intl';
import type { SettingsGroup } from '@discord-react/settings';
import { Heading, Stack, Text } from 'discord-mana';
import { SettingControl } from './SettingControl';

interface SettingsSectionProps {
  group: SettingsGroup;
}

export const SettingsSection = ({ group }: SettingsSectionProps) => {
  const { title, description, settings } = group;
  const shown = Object.entries(settings).filter(([, setting]) => !setting.hidden);

  return (
    <Stack as="section" gap={16}>
      <Heading variant="heading-lg/semibold">{getText(title)}</Heading>
      {description && <Text variant="body-sm/normal">{getText(description)}</Text>}

      {shown.map(([name, setting]) => (
        <SettingControl key={name} group={group} name={name} setting={setting} />
      ))}
    </Stack>
  );
};
