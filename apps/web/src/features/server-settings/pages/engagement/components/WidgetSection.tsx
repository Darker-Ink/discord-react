import { GuildVisibility } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FieldSet, Spinner, Switch, Text } from 'discord-mana';
import { streamerMode } from '@discord/settings';
import { useEffect } from 'react';
import { StreamerModeNotice } from '@/features/settings';
import { useGuildProfile } from '@/features/server-settings/hooks/useGuildProfile';
import { widgetDraft } from '@/features/server-settings/pages/engagement/lib/engagementValues';
import { loadWidget, useWidget } from '@/features/server-settings/pages/engagement/lib/widgetStore';
import type { GuildWidget } from '@discord/core';
import { WidgetDetails } from './WidgetDetails';
import styles from './WidgetSection.module.css';

interface WidgetSettingsProps {
  guildId: string;
  widget: GuildWidget;
}

const WidgetSettings = ({ guildId, widget }: WidgetSettingsProps) => {
  const values = widgetDraft.useValues(widget);
  const profile = useGuildProfile(guildId);
  const isPrivate = profile?.value?.visibility === GuildVisibility.Restricted;

  return (
    <>
      <Switch
        label={intl.string(t.GUILD_SETTINGS_WIDGET_ENABLE_WIDGET)}
        checked={values.enabled}
        onChange={(enabled) => widgetDraft.change({ enabled })}
      />

      {isPrivate && !values.enabled && (
        <Text variant="body-sm/normal" color="text-subtle" className={styles.notice}>
          {intl.string(t.GUILD_PROFILE_WIDGET_DISCLAIMER)}
        </Text>
      )}

      {values.enabled && <WidgetDetails guildId={guildId} channelId={values.channel_id} />}
    </>
  );
};

const Widget = ({ guildId }: { guildId: string }) => {
  const widget = useWidget(guildId);

  useEffect(() => void loadWidget(guildId), [guildId]);

  return widget ? <WidgetSettings guildId={guildId} widget={widget} /> : <Spinner />;
};

/** A box for websites that shows who's online. */
export const WidgetSection = ({ guildId }: { guildId: string }) => {
  const isStreaming = streamerMode.use('isOn');

  return (
    <FieldSet
      label={intl.string(t.GUILD_SETTINGS_TITLE_SERVER_WIDGET)}
      description={intl.string(t.GUILD_SETTINGS_ENGAGEMENT_WIDGET_DESCRIPTION)}
    >
      {isStreaming ? <StreamerModeNotice /> : <Widget guildId={guildId} />}
    </FieldSet>
  );
};
