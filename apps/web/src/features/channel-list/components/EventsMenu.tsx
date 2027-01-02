import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

interface EventsMenuProps {
  guildId: string;
  onClose: () => void;
}

/** For a right click on "Events" above the channels. */
export const EventsMenu = ({ guildId, onClose }: EventsMenuProps) => {
  const isMuted = useGuildSettings(guildId)?.mute_scheduled_events ?? false;
  const hasUnread = useClientStore('guildUnreads', ({ unreads }) => unreads[guildId]?.hasUnreadEvents ?? false);

  return (
    <Menu
      navId="guild-scheduled-events-context-menu"
      aria-label={intl.string(t.GUILD_EVENTS)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={!hasUnread}
          action={() => void client.readStates.markEventsRead(guildId)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuCheckboxItem
          id="mute-events"
          label={intl.string(t.FORM_LABEL_MUTE_SCHEDULED_EVENTS)}
          checked={isMuted}
          action={() => void client.guilds.updateSettings(guildId, { mute_scheduled_events: !isMuted })}
        />
      </MenuGroup>
    </Menu>
  );
};
