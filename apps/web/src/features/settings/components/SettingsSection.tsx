import type { SettingsGroup } from '@discord-react/settings';
import { Heading, Stack, Text } from 'discord-mana';
import { SettingControl } from './SettingControl';

export const SettingsSection = ({ group }: { group: SettingsGroup }) => (
  <Stack as="section" gap={16}>
    <Heading variant="heading-lg/semibold">{group.title}</Heading>
    {group.description != null && <Text variant="body-sm/normal">{group.description}</Text>}
    {Object.entries(group.settings).map(([key, setting]) => (
      <SettingControl key={key} group={group} name={key} setting={setting} />
    ))}
  </Stack>
);
