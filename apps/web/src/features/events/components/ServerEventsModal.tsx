import type { Guild } from '@discord-react/core';
import type { ModalRenderProps } from 'discord-mana';
import { useMemo } from 'react';
import { useServerEvents } from '@/features/events/hooks/useServerEvents';
import { getEventFormData } from '@/features/events/lib/eventFormData';
import { EventsModal } from './EventsModal';

interface ServerEventsModalProps extends ModalRenderProps {
  guild: Guild;
}

/** `EventsModal` for a server the user is in. It follows the changes to the events. */
export const ServerEventsModal = ({ guild, ...props }: ServerEventsModalProps) => {
  const events = useServerEvents(guild);
  const formData = useMemo(() => getEventFormData(guild), [guild]);
  const canCreate = formData.canCreateExternal || formData.channels?.length !== 0;

  return <EventsModal {...props} {...formData} events={events} canCreate={canCreate} />;
};
