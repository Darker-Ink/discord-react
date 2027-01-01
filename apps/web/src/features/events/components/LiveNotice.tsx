import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Clickable, Heading, LocationIcon, Text, XSmallIcon } from 'discord-mana';
import type { ReactNode } from 'react';
import { useLiveNotice } from '@/features/events/hooks/useLiveNotice';
import { hideNotice } from '@/features/events/lib/hiddenNotices';
import { openEventDetails } from '@/features/events/lib/openEvents';
import { LiveNoticePeople } from './LiveNoticePeople';
import { LiveNoticePlace } from './LiveNoticePlace';
import styles from './LiveNotice.module.css';

/** Above the channels while a stage or an event is going on in the server. */
export const LiveNotice = ({ guild }: { guild: Guild }) => {
  const notice = useLiveNotice(guild);

  if (!notice) {
    return null;
  }

  const { id, topic, event, channel } = notice;
  const isExternal = event?.entity_type === GuildScheduledEventEntityType.External;

  const renderContent = (): ReactNode => {
    if (channel) {
      return <LiveNoticePeople channel={channel} />;
    }

    return (
      event && (
        <Button
          variant="active"
          size="sm"
          text={intl.string(t.SEE_DETAIL)}
          fullWidth
          onClick={() => openEventDetails(event)}
        />
      )
    );
  };

  return (
    <div className={styles.notice}>
      <div className={styles.line}>
        <span className={styles.dot} />

        <Text variant="body-xs/semibold" color="text-feedback-positive">
          {intl.string(isExternal ? t.STAGE_CHANNEL_HAPPENING_NOW : t.STAGE_CHANNEL_LIVE_NOW)}
        </Text>

        <Clickable className={styles.close} aria-label={intl.string(t.CLOSE)} onClick={() => hideNotice(id)}>
          <XSmallIcon size="xs" color="currentColor" />
        </Clickable>
      </div>

      <Heading variant="heading-sm/semibold" color="text-strong" lineClamp={2}>
        {topic}
      </Heading>

      {channel ? (
        <LiveNoticePlace channel={channel} />
      ) : (
        <div className={styles.line}>
          <LocationIcon className={styles.icon} size="custom" width={16} height={16} color="currentColor" />

          <Text className={styles.place} variant="body-xs/normal" color="none">
            {event?.entity_metadata?.location}
          </Text>
        </div>
      )}

      {renderContent()}
    </div>
  );
};
