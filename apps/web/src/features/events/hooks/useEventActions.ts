import { findEventException, isEventActive } from '@discord-react/core';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { BellIcon, CheckmarkLargeIcon, LinkIcon, type ButtonProps } from 'discord-mana';
import { canStart } from '@/features/events/lib/eventTime';
import { getEventUrl } from '@/features/events/lib/eventLinks';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { useCopyLink } from './useCopyLink';
import { useEventRsvp } from './useEventRsvp';
import { useNow } from './useNow';

const { External, Voice } = GuildScheduledEventEntityType;

const getJoinText = ({ event, isJoined, canConnect = true }: EventDetails) => {
  if (!canConnect) {
    return 'Channel Locked';
  }

  if (isJoined) {
    return 'Go To Channel';
  }

  return event.entity_type === Voice ? 'Join' : 'Listen In';
};

/** The buttons of an event: share, join, interested, start and end. */
export const useEventActions = (details: EventDetails, occurrenceId: string | null, onActionTaken?: () => void) => {
  const { event, canManage, canConnect = true, onJoinChannel } = details;
  const isExternal = event.entity_type === External;
  const isCanceled = !!findEventException(event, occurrenceId)?.is_canceled;
  const rsvp = useEventRsvp(details, occurrenceId);
  const link = useCopyLink(getEventUrl(event, occurrenceId));
  const now = useNow();

  const actions: ButtonProps[] = [
    {
      variant: 'secondary',
      icon: link.isCopied ? CheckmarkLargeIcon : LinkIcon,
      text: link.isCopied ? 'Copied' : 'Copy Link',
      disabled: link.isCopied,
      onClick: () => void link.copy(),
    },
  ];

  if (!isEventActive(event)) {
    actions.push({
      variant: rsvp.isInterested ? 'active' : 'secondary',
      icon: rsvp.isInterested ? CheckmarkLargeIcon : BellIcon,
      text: 'Interested',
      'aria-pressed': rsvp.isInterested,
      onClick: () => void rsvp.ask(),
    });

    if (canManage && !isCanceled && canStart(event, now)) {
      actions.push({
        variant: 'primary',
        text: 'Start',
        onClick: () => void eventModals.start.open({ ...details, onStarted: onActionTaken }),
      });
    }

    return actions;
  }

  if (!isExternal) {
    actions.push({
      variant: 'active',
      text: getJoinText(details),
      disabled: !canConnect,

      onClick: () => {
        onJoinChannel?.();
        onActionTaken?.();
      },
    });
  }

  if (isExternal && canManage) {
    actions.push({ variant: 'secondary', text: 'End Event', onClick: () => void eventModals.end.open({ event }) });
  }

  return actions;
};
