import { Anchor, Divider, Stack, Switch, Text } from 'discord-mana';
import type { NotificationSettingsState } from '@/features/guilds/hooks/useNotificationSettings';
import { HIGHLIGHTS_OFF, HIGHLIGHTS_ON, isMuted } from '@/features/guilds/lib/notificationSettings';
import { helpArticle } from '@/shared/lib/helpArticle';

export const OtherSection = ({ settings, update }: NotificationSettingsState) => {
  const muted = isMuted(settings);

  return (
    <Stack gap={16}>
      <Switch
        label={
          <>
            Suppress <strong>@everyone</strong> and <strong>@here</strong>
          </>
        }
        checked={settings.suppress_everyone}
        onChange={(checked) => update({ suppress_everyone: checked })}
      />

      <Divider />

      <Switch
        label="Suppress All Role @mentions"
        checked={settings.suppress_roles}
        onChange={(checked) => update({ suppress_roles: checked })}
      />

      <Divider />

      <Stack gap={4}>
        <Switch
          label="Suppress Highlights"
          description="Highlights provide occasional updates when your friends are chatting in busy servers, and more."
          checked={muted || settings.notify_highlights === HIGHLIGHTS_OFF}
          disabled={muted}
          onChange={(checked) => update({ notify_highlights: checked ? HIGHLIGHTS_OFF : HIGHLIGHTS_ON })}
        />

        <Anchor href={helpArticle('5304469213079')} target="_blank">
          <Text variant="body-sm/normal" color="text-link">
            Learn more about Highlights
          </Text>
        </Anchor>
      </Stack>

      <Divider />

      <Switch
        label="Mute New Events"
        checked={settings.mute_scheduled_events}
        onChange={(checked) => update({ mute_scheduled_events: checked })}
      />

      <Divider />

      <Switch
        label="Mobile Push Notifications"
        checked={!muted && settings.mobile_push}
        disabled={muted}
        onChange={(checked) => update({ mobile_push: checked })}
      />
    </Stack>
  );
};
