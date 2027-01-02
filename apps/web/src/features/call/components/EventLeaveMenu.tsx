import type { ScheduledEvent } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleXIcon, Menu, MenuItem } from 'discord-mana';
import { client } from '@/shared/lib/client';

/** From the button to leave, while an event of theirs goes on in the channel. */
export const EventLeaveMenu = ({ event, onClose }: { event: ScheduledEvent; onClose: () => void }) => (
  <Menu navId="exit-options" aria-label={intl.string(t.DISCONNECT_MENU)} onClose={onClose} onSelect={undefined}>
    <MenuItem
      id="end-voice-event"
      label={intl.string(t.END_EVENT)}
      color="danger"
      icon={CircleXIcon}
      action={() => void client.scheduledEvents.end(event).catch(() => undefined)}
    />
  </Menu>
);
