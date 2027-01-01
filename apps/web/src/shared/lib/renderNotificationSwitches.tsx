import { HighlightLevel, type GuildSettings } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuCheckboxItem, MenuGroup } from 'discord-mana';
import { client } from './client';

/** What else a server can send notifications for. Menus read their children, so this can't be a component. */
export const renderNotificationSwitches = (guildId: string, settings: GuildSettings | undefined) => {
  const areHighlightsOff = settings?.notify_highlights === HighlightLevel.Off;
  const hasMobilePush = settings?.mobile_push ?? true;
  const update = (changes: Partial<GuildSettings>) => void client.guilds.updateSettings(guildId, changes);

  return [
    <MenuGroup key="suppress">
      <MenuCheckboxItem
        id="suppress-everyone"
        label={intl.format(t.FORM_LABEL_SUPPRESS_EVERYONE, {})}
        checked={settings?.suppress_everyone ?? false}
        action={() => update({ suppress_everyone: !settings?.suppress_everyone })}
      />

      <MenuCheckboxItem
        id="suppress-roles"
        label={intl.string(t.FORM_LABEL_SUPPRESS_ROLES)}
        checked={settings?.suppress_roles ?? false}
        action={() => update({ suppress_roles: !settings?.suppress_roles })}
      />

      <MenuCheckboxItem
        id="suppress-highlights"
        label={intl.string(t.FORM_LABEL_SUPPRESS_HIGHLIGHTS)}
        checked={areHighlightsOff}
        action={() => update({ notify_highlights: areHighlightsOff ? HighlightLevel.On : HighlightLevel.Off })}
      />

      <MenuCheckboxItem
        id="mute-events"
        label={intl.string(t.FORM_LABEL_MUTE_SCHEDULED_EVENTS)}
        checked={settings?.mute_scheduled_events ?? false}
        action={() => update({ mute_scheduled_events: !settings?.mute_scheduled_events })}
      />
    </MenuGroup>,

    <MenuGroup key="mobile">
      <MenuCheckboxItem
        id="mobile-push"
        label={intl.string(t.FORM_LABEL_MOBILE_PUSH_NOTIFICATIONS)}
        checked={hasMobilePush}
        action={() => update({ mobile_push: !hasMobilePush })}
      />
    </MenuGroup>,
  ];
};
