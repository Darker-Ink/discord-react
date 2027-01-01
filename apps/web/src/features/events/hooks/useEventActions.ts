import { findEventException, isEventActive } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { BellIcon, CheckmarkLargeIcon, LinkIcon, ShareIcon, type ButtonProps } from 'discord-mana';
import { canShareInvite } from '@/features/events/lib/canShareInvite';
import { canStart } from '@/features/events/lib/eventTime';
import { getEventUrl } from '@/features/events/lib/eventLinks';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { joinEvent } from '@/features/events/lib/joinEvent';
import { openInvite } from '@/features/invites';
import { useCopyLink } from './useCopyLink';
import { useEventRsvp } from './useEventRsvp';
import { useIsInEventChannel } from './useIsInEventChannel';
import { useNow } from './useNow';

const { External, Voice } = GuildScheduledEventEntityType;

const getJoinText = ({ event, canConnect = true }: EventDetails, isJoined: boolean) => {
  if (!canConnect) {
    return intl.string(t.CHANNEL_LOCKED_SHORT);
  }

  if (isJoined) {
    return intl.string(t.GO_TO_CHANNEL);
  }

  return intl.string(event.entity_type === Voice ? t.GUILD_EVENT_JOIN : t.STAGE_CHANNEL_JOIN_BUTTON);
};

interface EventActionsOptions {
  /** Invites people to the event where that's possible, instead of copying its link. */
  sharesInvite?: boolean;

  /** After joining or starting it. */
  onActionTaken?: () => void;
}

/** The buttons of an event: share, join, interested, start and end. */
export const useEventActions = (
  details: EventDetails,
  occurrenceId: string | null,
  { sharesInvite = false, onActionTaken }: EventActionsOptions,
) => {
  const { event, canManage, canConnect = true } = details;
  const isExternal = event.entity_type === External;
  const isCanceled = !!findEventException(event, occurrenceId)?.is_canceled;
  const rsvp = useEventRsvp(details, occurrenceId);
  const link = useCopyLink(getEventUrl(event, occurrenceId));
  const isJoined = useIsInEventChannel(event);
  const now = useNow();

  const shareAction: ButtonProps = {
    variant: 'secondary',
    icon: ShareIcon,
    text: intl.string(t.SHARE),
    'aria-label': intl.string(t.SHARE_LINK),
    onClick: () => openInvite(event.guild_id, event.channel_id ?? undefined, { type: 'event', eventId: event.id }),
  };

  const copyAction: ButtonProps = {
    variant: 'secondary',
    icon: link.isCopied ? CheckmarkLargeIcon : LinkIcon,
    text: intl.string(link.isCopied ? t.COPIED : t.COPY_LINK),
    disabled: link.isCopied,
    onClick: () => void link.copy(),
  };

  const actions = [sharesInvite && canShareInvite(event) ? shareAction : copyAction];

  if (!isEventActive(event)) {
    actions.push({
      variant: rsvp.isInterested ? 'active' : 'secondary',
      icon: rsvp.isInterested ? CheckmarkLargeIcon : BellIcon,
      text: intl.string(t.INDICATE_RSVP),
      'aria-pressed': rsvp.isInterested,
      onClick: () => void rsvp.ask(),
    });

    if (canManage && !isCanceled && canStart(event, now)) {
      actions.push({
        variant: 'primary',
        text: intl.string(t.START),
        onClick: () => void eventModals.start.open({ ...details, onStarted: onActionTaken }),
      });
    }

    return actions;
  }

  if (!isExternal) {
    actions.push({
      variant: 'active',
      text: getJoinText(details, isJoined),
      disabled: !canConnect,

      onClick: () => {
        joinEvent(event);
        onActionTaken?.();
      },
    });
  }

  if (isExternal && canManage) {
    actions.push({
      variant: 'secondary',
      text: intl.string(t.END_EVENT),
      onClick: () => void eventModals.end.open({ event }),
    });
  }

  return actions;
};
