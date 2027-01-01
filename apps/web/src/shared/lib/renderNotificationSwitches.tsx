import type { GuildSettings } from '@discord-react/core';
import { MenuCheckboxItem, MenuGroup } from 'discord-mana';
import { client } from './client';

const Highlights = { Off: 1, On: 2 } as const;

/** What else a server can send notifications for. Menus read their children, so this can't be a component. */
export const renderNotificationSwitches = (guildId: string, settings: GuildSettings | undefined) => {
  const areHighlightsOff = settings?.notify_highlights === Highlights.Off;
  const hasMobilePush = settings?.mobile_push ?? true;
  const update = (changes: Partial<GuildSettings>) => void client.guilds.updateNotifications(guildId, changes);

  return [
    <MenuGroup key="suppress">
      <MenuCheckboxItem
        id="suppress-everyone"
        label={
          <>
            Suppress <strong>@everyone</strong> and <strong>@here</strong>
          </>
        }
        checked={settings?.suppress_everyone ?? false}
        action={() => update({ suppress_everyone: !settings?.suppress_everyone })}
      />

      <MenuCheckboxItem
        id="suppress-roles"
        label="Suppress All Role @mentions"
        checked={settings?.suppress_roles ?? false}
        action={() => update({ suppress_roles: !settings?.suppress_roles })}
      />

      <MenuCheckboxItem
        id="suppress-highlights"
        label="Suppress Highlights"
        checked={areHighlightsOff}
        action={() => update({ notify_highlights: areHighlightsOff ? Highlights.On : Highlights.Off })}
      />

      <MenuCheckboxItem
        id="mute-events"
        label="Mute New Events"
        checked={settings?.mute_scheduled_events ?? false}
        action={() => update({ mute_scheduled_events: !settings?.mute_scheduled_events })}
      />
    </MenuGroup>,

    <MenuGroup key="mobile">
      <MenuCheckboxItem
        id="mobile-push"
        label="Mobile Push Notifications"
        checked={hasMobilePush}
        action={() => update({ mobile_push: !hasMobilePush })}
      />
    </MenuGroup>,
  ];
};
