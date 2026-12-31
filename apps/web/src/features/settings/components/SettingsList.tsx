import { useSettingsGroups } from '@discord-react/settings';
import { Stack } from 'discord-mana';
import { SettingsSection } from './SettingsSection';

/** Every group of settings, the built-in ones and those of plugins. */
export const SettingsList = () => {
  const groups = useSettingsGroups();

  return (
    <Stack gap={32}>
      {groups.map((group) => (
        <SettingsSection key={group.id} group={group} />
      ))}
    </Stack>
  );
};
