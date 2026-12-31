import { Button, ButtonGroup } from 'discord-mana';
import { useEventActions } from '@/features/events/hooks/useEventActions';
import { getNextOccurrenceId } from '@/features/events/lib/occurrences';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { EventCard } from './EventCard';
import { EventMenuButton } from './EventMenuButton';

interface EventListItemProps {
  details: EventDetails;

  /** Joining a channel or starting an event closes the list. */
  onActionTaken: () => void;
}

export const EventListItem = ({ details, onActionTaken }: EventListItemProps) => {
  const nextId = getNextOccurrenceId(details.event);
  const actions = useEventActions(details, nextId, onActionTaken);

  return (
    <EventCard
      details={details}
      occurrenceId={nextId}
      onOpen={(occurrenceId) => void eventModals.details.open({ details, occurrenceId })}
      actions={
        <ButtonGroup size="sm">
          <EventMenuButton details={details} occurrenceId={nextId} />

          {actions.map((action, index) => (
            <Button key={index} {...action} />
          ))}
        </ButtonGroup>
      }
    />
  );
};
