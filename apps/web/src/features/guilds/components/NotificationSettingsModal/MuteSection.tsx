import { intl, t } from '@discord/i18n';
import { Divider, Select, Stack, Switch } from 'discord-mana';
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
        label={intl.formatToPlainString(t.FORM_LABEL_MUTE_SERVER, { name: guildName })}
        description={intl.string(t.FORM_LABEL_MUTE_SERVER_DESCRIPTION)}
        checked={muted}
        onChange={(checked) => update({ muted: checked })}
      />

      {muted && (
        <Select
          label={intl.string(t.MUTE_UNTIL)}
          fullWidth
          selectionMode="single"
          options={MUTE_DURATIONS.map((duration) => ({ ...duration, label: intl.string(duration.label) }))}
          value={getMuteDuration(settings.mute_config)}
          onSelectionChange={(seconds) => update({ muted: true, mute_config: createMuteConfig(Number(seconds)) })}
        />
      )}

      <Divider />
    </Stack>
  );
};
