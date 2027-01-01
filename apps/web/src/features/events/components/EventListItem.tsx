import { getNextOccurrenceId } from '@discord/core';
import { Button, ButtonGroup } from 'discord-mana';
import { useEventActions } from '@/features/events/hooks/useEventActions';
import { joinEvent } from '@/features/events/lib/joinEvent';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { EventCard } from './EventCard';
import { EventMenu } from './EventMenu';
import { EventMenuButton } from './EventMenuButton';

interface EventListItemProps {
  details: EventDetails;

  /** Joining a channel or starting an event closes the list. */
  onActionTaken: () => void;
}

export const EventListItem = ({ details, onActionTaken }: EventListItemProps) => {
  const nextId = getNextOccurrenceId(details.event);
  const actions = useEventActions(details, nextId, { sharesInvite: true, onActionTaken });

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <EventMenu {...props} details={details} occurrenceId={nextId} />
  ));

  const join = () => {
    joinEvent(details.event);
    onActionTaken();
  };

  return (
    <>
      <EventCard
        details={details}
        occurrenceId={nextId}
        onJoin={join}
        onOpen={(occurrenceId) => void eventModals.details.open({ details, occurrenceId })}
        onContextMenu={openContextMenu}
        actions={
          // These don't open the event.
          <div onClick={(click) => click.stopPropagation()}>
            <ButtonGroup size="sm">
              <EventMenuButton details={details} occurrenceId={nextId} />

              {actions.map((action, index) => (
                <Button key={index} {...action} />
              ))}
            </ButtonGroup>
          </div>
        }
      />

      {contextMenu}
    </>
  );
};
