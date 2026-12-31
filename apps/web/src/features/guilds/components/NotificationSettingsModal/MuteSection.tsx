import { Select, Stack, Switch } from 'discord-mana';
import type { NotificationSettingsState } from '@/features/guilds/hooks/useNotificationSettings';
import { MUTE_DURATIONS, createMuteConfig, getMuteDuration } from '@/features/guilds/lib/muteDurations';
import { isMuted } from '@/features/guilds/lib/notificationSettings';

interface MuteSectionProps extends NotificationSettingsState {
  guildName: string;
}

export const MuteSection = ({ guildName, settings, update }: MuteSectionProps) => {
  const muted = isMuted(settings);

  return (
    <Stack gap={20}>
      <Switch
        label={
          <>
            Mute <strong>{guildName}</strong>
          </>
        }
        description="Muting a server prevents unread indicators and notifications from appearing unless you are mentioned."
        checked={muted}
        onChange={(checked) => update({ muted: checked, mute_config: null })}
      />

      {muted && (
        <Select
          label="Mute duration"
          fullWidth
          selectionMode="single"
          options={MUTE_DURATIONS}
          value={getMuteDuration(settings.mute_config)}
          onSelectionChange={(seconds) => update({ muted: true, mute_config: createMuteConfig(Number(seconds)) })}
        />
      )}
    </Stack>
  );
};
