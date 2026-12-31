import {
  Button,
  CalendarIcon,
  CloseButton,
  Heading,
  LegacyModalHeader,
  ModalContent,
  ModalRoot,
  ModalSize,
  type ModalRenderProps,
} from 'discord-mana';
import type { EventDetails, EventFormData } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { pluralize } from '@/shared/lib/pluralize';
import { EventListItem } from './EventListItem';
import { NoEvents } from './NoEvents';
import styles from './EventsModal.module.css';

interface EventsModalProps extends ModalRenderProps, EventFormData {
  /** In the order they start. */
  events: Omit<EventDetails, keyof EventFormData>[];

  canCreate?: boolean;

  /** Opens the roles in the server settings. Leave it out when they can't manage roles. */
  onOpenRoles?: () => void;
}

/** The upcoming events of a server. */
export const EventsModal = ({
  events,
  canCreate,
  onOpenRoles,
  transitionState,
  onClose,
  ...formData
}: EventsModalProps) => (
  <ModalRoot transitionState={transitionState} size={ModalSize.MEDIUM}>
    <LegacyModalHeader className={styles.header} separator={false}>
      <CalendarIcon className={styles.icon} size="md" color="currentColor" />

      <Heading variant="heading-sm/semibold" color="text-strong">
        {events.length > 0 ? pluralize(events.length, 'Event') : 'Events'}
      </Heading>

      {canCreate && (
        <>
          <span className={styles.divider} aria-hidden>
            |
          </span>

          <Button size="sm" text="Create Event" onClick={() => void eventModals.create.open(formData)} />
        </>
      )}

      <div className={styles.close}>
        <CloseButton onClick={onClose} />
      </div>
    </LegacyModalHeader>

    <ModalContent>
      {events.length > 0 ? (
        <div className={styles.events}>
          {events.map((details) => (
            <EventListItem key={details.event.id} details={{ ...formData, ...details }} onActionTaken={onClose} />
          ))}
        </div>
      ) : (
        <NoEvents
          onOpenRoles={
            onOpenRoles &&
            (() => {
              onOpenRoles();
              onClose();
            })
          }
        />
      )}
    </ModalContent>
  </ModalRoot>
);
