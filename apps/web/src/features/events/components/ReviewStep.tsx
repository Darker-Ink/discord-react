import { intl, t } from '@discord/i18n';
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

  return (
    <div>
      <EventCard details={details} occurrenceId={null} imageStyle="banner" isPreview />

      <div className={styles.text}>
        <Heading ref={titleRef} variant="heading-xl/semibold" color="text-strong" tabIndex={-1}>
          {intl.string(t.GUILD_EVENT_PREVIEW_TITLE)}
        </Heading>

        <Text variant="body-md/normal" color="text-subtle">
          {channel
            ? intl.format(t.GUILD_EVENT_PREVIEW_BODY, {
                channelName: channel.name,

                channelHook: (_, key) => (
                  <strong key={key} className={styles.channel}>
                    <ChannelIcon className={styles.icon} channel={channel} size="custom" width={20} height={20} />
                    {channel.name}
                  </strong>
                ),
              })
            : intl.string(t.GUILD_EVENT_PREVIEW_EXTERNAL_EVENT_BODY)}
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
