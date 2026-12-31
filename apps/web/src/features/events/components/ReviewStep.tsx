import { Heading, Text } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { EventCard } from './EventCard';
import styles from './ReviewStep.module.css';

interface ReviewStepProps {
  details: EventDetails;
  error?: string;
}

export const ReviewStep = ({ details, error }: ReviewStepProps) => {
  const { channel } = details;

  return (
    <div>
      <EventCard details={details} occurrenceId={null} imageStyle="banner" />

      <div className={styles.text}>
        <Heading variant="heading-xl/semibold" color="text-strong">
          Here's a preview of your event.
        </Heading>

        <Text variant="body-md/normal" color="text-subtle">
          {channel ? (
            <>
              When it's time, visit{' '}
              <strong className={styles.channel}>
                <ChannelIcon className={styles.icon} channel={channel} size="custom" width={20} height={20} />
                {channel.name}
              </strong>{' '}
              to start the event!
            </>
          ) : (
            "This event will auto start when it's time."
          )}
        </Text>

        {error && (
          <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </div>
    </div>
  );
};
