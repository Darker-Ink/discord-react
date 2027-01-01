import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CalendarIcon } from 'discord-mana';
import { useInterestedCount } from '@/features/events/hooks/useInterestedCount';
import { useNow } from '@/features/events/hooks/useNow';
import { useSoonEvents } from '@/features/events/hooks/useSoonEvents';
import { dismissPrompt } from '@/features/events/lib/dismissedPrompts';
import { getEventTime } from '@/features/events/lib/eventTime';
import { canManage, openEventDetails, openStartEvent } from '@/features/events/lib/openEvents';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { PromptCard } from '@/shared/components/PromptCard';

interface EventPromptsProps {
  channel: Channel;
  isDismissible?: boolean;

  /** Of each card. */
  className?: string;
}

interface EventPromptProps extends Omit<EventPromptsProps, 'channel'> {
  event: ScheduledEvent;
}

const EventPrompt = ({ event, isDismissible = false, className }: EventPromptProps) => {
  const { name: eventName } = event;
  const count = useInterestedCount(event, null);
  const { startText: startTime } = getEventTime(event, null, useNow());
  const canStart = canManage(event);

  return (
    <PromptCard
      className={className}
      Icon={CalendarIcon}
      title={intl.formatToPlainString(canStart ? t.GUILD_EVENT_START_PROMPT : t.GUILD_EVENT_UPCOMING_PROMPT, {
        eventName,
      })}
      description={intl.formatToPlainString(t.GUILD_EVENT_START_PROMPT_DESCRIPTION, { startTime })}
      note={count > 0 ? intl.formatToPlainString(t.GUILD_EVENT_INTERESTED, { count }) : undefined}
      onClick={() => (canStart ? openStartEvent(event) : openEventDetails(event))}
      onDismiss={isDismissible ? () => dismissPrompt(event.id) : undefined}
    />
  );
};

/** The events that start within a quarter of an hour in a voice channel or stage. */
export const EventPrompts = ({ channel, ...props }: EventPromptsProps) =>
  useSoonEvents(channel).map((event) => <EventPrompt key={event.id} event={event} {...props} />);
