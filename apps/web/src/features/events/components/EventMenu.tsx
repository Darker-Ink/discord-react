import { intl, t } from '@discord-react/intl';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useEventRsvp } from '@/features/events/hooks/useEventRsvp';
import { getEventMenuState } from '@/features/events/lib/eventMenuState';
import { downloadCalendarFile, openCalendarSite } from '@/features/events/lib/calendarLinks';
import { copyEventUrl } from '@/features/events/lib/eventLinks';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { client } from '@/shared/lib/client';

export interface EventMenuProps {
  details: EventDetails;
  occurrenceId: string | null;

  /** The menu of one event in the list of a series, without what's about the whole series. */
  isInSeriesList?: boolean;

  onClose: () => void;
}

export const EventMenu = ({ details, occurrenceId, isInSeriesList = false, onClose }: EventMenuProps) => {
  const { event } = details;
  const rsvp = useEventRsvp(details, occurrenceId);
  const can = getEventMenuState(details, occurrenceId, isInSeriesList);

  const editOccurrence = () => occurrenceId && eventModals.editOccurrence.open({ event, occurrenceId });
  const editSeries = () => eventModals.edit.open({ ...details, event });
  const cancelSeries = () => eventModals.cancel.open({ event, occurrenceId: null });
  const rsvpText = rsvp.isInterested ? 'Mark as Not Interested' : 'Mark as Interested';

  return (
    <Menu navId="event" aria-label="Event Actions" onClose={onClose}>
      <MenuGroup>
        {!can.isActive && (
          <MenuItem id="calendar" label="Add to Calendar" action={() => downloadCalendarFile(details, occurrenceId)}>
            <MenuItem
              id="google"
              label="Add to Google Calendar"
              action={() => openCalendarSite('google', details, occurrenceId)}
            />

            <MenuItem id="ics" label="Download ICS file" action={() => downloadCalendarFile(details, occurrenceId)} />
            <MenuItem id="yahoo" label="Add to Yahoo" action={() => openCalendarSite('yahoo', details, occurrenceId)} />

            <MenuItem
              id="outlook"
              label="Add to Outlook"
              action={() => openCalendarSite('outlook', details, occurrenceId)}
            />
          </MenuItem>
        )}

        {can.start && <MenuItem id="start" label="Start Event" action={() => eventModals.start.open(details)} />}

        {can.edit && !can.editSeries && (
          <MenuItem id="edit" label="Edit Event" action={isInSeriesList ? editOccurrence : editSeries} />
        )}

        {can.editSeries && (
          <MenuItem id="edit" label="Edit Event">
            <MenuItem id="edit-one" label="Edit this Event" disabled={!can.editOccurrence} action={editOccurrence} />

            <MenuItem
              id="edit-all"
              label={intl.string(t.EDIT_ALL_EVENTS)}
              disabled={!can.editAll}
              action={editSeries}
            />
          </MenuItem>
        )}

        {can.end && (
          <MenuItem id="end" label="End Event" color="danger" action={() => eventModals.end.open({ event })} />
        )}

        {can.cancel && !occurrenceId && (
          <MenuItem id="cancel" label="Cancel Event" color="danger" action={cancelSeries} />
        )}

        {can.cancel && occurrenceId && (
          <MenuItem id="cancel" label="Cancel Event" color="danger">
            <MenuItem
              id="cancel-one"
              label="Cancel this Event"
              color="danger"
              disabled={can.restore}
              action={() => eventModals.cancel.open({ event, occurrenceId })}
            />

            <MenuItem id="cancel-all" label="Cancel all Events in this Series" color="danger" action={cancelSeries} />
          </MenuItem>
        )}

        {can.restore && occurrenceId && (
          <MenuItem
            id="restore"
            label="Restore Event"
            action={() => client.scheduledEvents.restoreOccurrence(event, occurrenceId)}
          />
        )}

        {occurrenceId ? (
          <MenuItem id="copy" label="Copy Event Link">
            <MenuItem
              id="copy-one"
              label="Copy Link for Only this Event"
              action={() => copyEventUrl(event, occurrenceId)}
            />

            <MenuItem id="copy-all" label="Copy Link for all Events" action={() => copyEventUrl(event, null)} />
          </MenuItem>
        ) : (
          <MenuItem id="copy" label="Copy Event Link" action={() => copyEventUrl(event, null)} />
        )}

        {isInSeriesList && !can.restore && (
          <MenuItem id="rsvp" label={rsvpText}>
            <MenuItem id="rsvp-one" label="Only this event" action={() => rsvp.toggle(occurrenceId)} />

            <MenuItem
              id="rsvp-all"
              label="All events in this series"
              disabled={!rsvp.canChangeSeries}
              action={() => rsvp.toggle(null)}
            />
          </MenuItem>
        )}
      </MenuGroup>
    </Menu>
  );
};
