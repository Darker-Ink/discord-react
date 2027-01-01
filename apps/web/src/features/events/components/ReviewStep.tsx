import type { Ref } from 'react';
import { Heading, Text } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { EventCard } from './EventCard';
import styles from './ReviewStep.module.css';

interface ReviewStepProps {
  details: EventDetails;
  error?: string;
  titleRef: Ref<HTMLHeadingElement>;
}

export const ReviewStep = ({ details, error, titleRef }: ReviewStepProps) => {
  const { channel } = details;

  const channelName = channel && (
    <strong className={styles.channel}>
      <ChannelIcon className={styles.icon} channel={channel} size="custom" width={20} height={20} />
      {channel.name}
    </strong>
  );

  return (
    <div>
      <EventCard details={details} occurrenceId={null} imageStyle="banner" />

      <div className={styles.text}>
        <Heading ref={titleRef} variant="heading-xl/semibold" color="text-strong" tabIndex={-1}>
          Here's a preview of your event.
        </Heading>

        <Text variant="body-md/normal" color="text-subtle">
          {channelName ? (
            <>When it's time, visit {channelName} to start the event!</>
          ) : (
            "This event will auto start when it's time."
          )}
        </Text>

        {error && (
          <Text className={styles.error} variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </div>
    </div>
  );
};
