import { intl, t } from '@discord/i18n';
import { FlagIcon, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useEventRsvp } from '@/features/events/hooks/useEventRsvp';
import { getEventMenuState } from '@/features/events/lib/eventMenuState';
import { downloadCalendarFile, openCalendarSite } from '@/features/events/lib/calendarLinks';
import { copyEventUrl } from '@/features/events/lib/eventLinks';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { openReport } from '@/features/users/lib/report/openReport';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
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

  const copyEventId = useCopyIdItem(intl.string(t.COPY_ID_EVENT), event.id, { isIconLast: true });

  const copyOccurrenceId = useCopyIdItem(intl.string(t.COPY_ID_EVENT_RECURRENCE), occurrenceId ?? '', {
    isIconLast: true,
  });

  const editOccurrence = () => occurrenceId && eventModals.editOccurrence.open({ event, occurrenceId });
  const editSeries = () => eventModals.edit.open({ ...details, event });
  const cancelSeries = () => eventModals.cancel.open({ event, occurrenceId: null });
  const rsvpText = intl.string(rsvp.isInterested ? t.EVENT_MARK_NOT_INTERESTED : t.EVENT_MARK_INTERESTED);

  return (
    <Menu navId="event" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
        {!can.isActive && (
          <MenuItem
            id="calendar"
            label={intl.string(t.ADD_TO_CALENDAR)}
            action={() => downloadCalendarFile(details, occurrenceId)}
          >
            <MenuItem
              id="google"
              label={intl.string(t.ADD_TO_GOOGLE_CALENDAR)}
              action={() => openCalendarSite('google', details, occurrenceId)}
            />

            <MenuItem
              id="ics"
              label={intl.string(t.DOWNLOAD_ICS)}
              action={() => downloadCalendarFile(details, occurrenceId)}
            />

            <MenuItem
              id="yahoo"
              label={intl.string(t.ADD_TO_YAHOO)}
              action={() => openCalendarSite('yahoo', details, occurrenceId)}
            />

            <MenuItem
              id="outlook"
              label={intl.string(t.ADD_TO_OUTLOOK)}
              action={() => openCalendarSite('outlook', details, occurrenceId)}
            />
          </MenuItem>
        )}

        {can.start && (
          <MenuItem id="start" label={intl.string(t.START_EVENT)} action={() => eventModals.start.open(details)} />
        )}

        {can.edit && !can.editSeries && (
          <MenuItem id="edit" label={intl.string(t.EDIT_EVENT)} action={isInSeriesList ? editOccurrence : editSeries} />
        )}

        {can.editSeries && (
          <MenuItem id="edit" label={intl.string(t.EDIT_EVENT)}>
            <MenuItem
              id="edit-one"
              label={intl.string(t.EDIT_THIS_EVENT)}
              disabled={!can.editOccurrence}
              action={editOccurrence}
            />

            <MenuItem
              id="edit-all"
              label={intl.string(t.EDIT_ALL_EVENTS)}
              disabled={!can.editAll}
              action={editSeries}
            />
          </MenuItem>
        )}

        {can.end && (
          <MenuItem
            id="end"
            label={intl.string(t.END_EVENT)}
            color="danger"
            action={() => eventModals.end.open({ event })}
          />
        )}

        {can.cancel && !occurrenceId && (
          <MenuItem id="cancel" label={intl.string(t.DELETE_EVENT)} color="danger" action={cancelSeries} />
        )}

        {can.cancel && occurrenceId && (
          <MenuItem id="cancel" label={intl.string(t.DELETE_EVENT)} color="danger">
            <MenuItem
              id="cancel-one"
              label={intl.string(t.DELETE_THIS_EVENT)}
              color="danger"
              disabled={can.restore}
              action={() => eventModals.cancel.open({ event, occurrenceId })}
            />

            <MenuItem
              id="cancel-all"
              label={intl.string(t.DELETE_ALL_EVENTS_IN_SERIES)}
              color="danger"
              action={cancelSeries}
            />
          </MenuItem>
        )}

        {can.restore && occurrenceId && (
          <MenuItem
            id="restore"
            label={intl.string(t.RESTORE_EVENT)}
            action={() => client.scheduledEvents.restoreOccurrence(event, occurrenceId)}
          />
        )}

        {occurrenceId ? (
          <MenuItem id="copy" label={intl.string(t.COPY_EVENT_LINK)}>
            <MenuItem
              id="copy-one"
              label={intl.string(t.COPY_RECURRENCE_LINK)}
              action={() => copyEventUrl(event, occurrenceId)}
            />

            <MenuItem id="copy-all" label={intl.string(t.COPY_SERIES_LINK)} action={() => copyEventUrl(event, null)} />
          </MenuItem>
        ) : (
          <MenuItem id="copy" label={intl.string(t.COPY_EVENT_LINK)} action={() => copyEventUrl(event, null)} />
        )}

        {isInSeriesList && !can.restore && (
          <MenuItem id="rsvp" label={rsvpText}>
            <MenuItem
              id="rsvp-one"
              label={intl.string(t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_OPTION_RECURRENCE)}
              action={() => rsvp.toggle(occurrenceId)}
            />

            <MenuItem
              id="rsvp-all"
              label={intl.string(t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_OPTION_SERIES)}
              disabled={!rsvp.canChangeSeries}
              action={() => rsvp.toggle(null)}
            />
          </MenuItem>
        )}
      </MenuGroup>

      {!isInSeriesList && (
        <MenuGroup>
          <MenuItem
            id="report"
            label={intl.string(t.REPORT_MODAL_REPORT_EVENT_MENU_ITEM)}
            icon={FlagIcon}
            color="danger"
            action={() => void openReport({ name: 'guild_scheduled_event', event, guild: details.guild })}
          />
        </MenuGroup>
      )}

      <MenuGroup>
        {copyEventId}
        {occurrenceId && copyOccurrenceId}
      </MenuGroup>
    </Menu>
  );
};
