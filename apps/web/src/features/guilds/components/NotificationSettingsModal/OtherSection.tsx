import { HelpArticle, HighlightLevel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, Stack, Switch, Text } from 'discord-mana';
import { HelpLink } from '@/shared/components/ExternalLink';
import type { NotificationSettingsState } from '@/features/guilds/hooks/useNotificationSettings';
import { isMuted } from '@/features/guilds/lib/notificationSettings';

export const OtherSection = ({ settings, update }: NotificationSettingsState) => {
  const muted = isMuted(settings);

  return (
    <Stack gap={16}>
      <Switch
        label={intl.format(t.FORM_LABEL_SUPPRESS_EVERYONE, {})}
        checked={settings.suppress_everyone}
        onChange={(checked) => update({ suppress_everyone: checked })}
      />

      <Divider />

      <Switch
        label={intl.string(t.FORM_LABEL_SUPPRESS_ROLES)}
        checked={settings.suppress_roles}
        onChange={(checked) => update({ suppress_roles: checked })}
      />

      <Divider />

      <Stack gap={4}>
        <Switch
          label={intl.string(t.FORM_LABEL_SUPPRESS_HIGHLIGHTS)}
          description={intl.string(t.HIGHLIGHTS_NOTE_SUBTEXT)}
          checked={muted || settings.notify_highlights === HighlightLevel.Off}
          disabled={muted}
          onChange={(checked) => update({ notify_highlights: checked ? HighlightLevel.Off : HighlightLevel.On })}
        />

        <HelpLink article={HelpArticle.Highlights}>
          <Text variant="body-sm/normal" color="text-link">
            {intl.string(t.HIGHLIGHTS_LEARN_MORE)}
          </Text>
        </HelpLink>
      </Stack>

      <Divider />

      <Switch
        label={intl.string(t.FORM_LABEL_MUTE_SCHEDULED_EVENTS)}
        checked={settings.mute_scheduled_events}
        onChange={(checked) => update({ mute_scheduled_events: checked })}
      />

      <Divider />

      <Switch
        label={intl.string(t.FORM_LABEL_MOBILE_PUSH_NOTIFICATIONS)}
        checked={!muted && settings.mobile_push}
        disabled={muted}
        onChange={(checked) => update({ mobile_push: checked })}
      />
    </Stack>
  );
};
