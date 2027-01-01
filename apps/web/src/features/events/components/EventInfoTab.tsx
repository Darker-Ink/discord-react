import { intl, t } from '@discord-react/intl';
import {
  Avatar,
  Clickable,
  GroupIcon,
  GuildIcon,
  GuildIconSizes,
  Heading,
  Text,
  getDefaultAvatarURL,
} from 'discord-mana';
import { describeInterested } from '@/features/events/lib/describeInterested';
import type { EventDetails } from '@/features/events/lib/types';
import { getDisplayName } from '@/shared/lib/names';
import { EventDescription } from './EventDescription';
import { EventLocation } from './EventLocation';
import { EventStatus } from './EventStatus';
import { OccurrenceList } from './OccurrenceList';
import styles from './EventInfoTab.module.css';

interface EventInfoTabProps {
  details: EventDetails;
  occurrenceId: string | null;
  onSelectOccurrence: (occurrenceId: string) => void;
  onOpenInterested: () => void;
}

export const EventInfoTab = ({ details, occurrenceId, onSelectOccurrence, onOpenInterested }: EventInfoTabProps) => {
  const { event, guild, creator } = details;

  return (
    <div>
      <EventStatus event={event} occurrenceId={occurrenceId} />

      <Heading className={styles.title} variant="heading-lg/semibold" color="text-strong">
        {event.name}
      </Heading>

      <div className={styles.rows}>
        <div className={styles.row}>
          <GuildIcon guild={guild} size={GuildIconSizes.MINI} active aria-hidden />
          <Text variant="body-sm/normal">{guild.name}</Text>
        </div>

        <EventLocation {...details} className={styles.location} />

        <div className={styles.row}>
          <GroupIcon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />

          <Clickable className={styles.link} onClick={onOpenInterested}>
            <Text variant="body-sm/normal">{describeInterested(event.user_count ?? 0)}</Text>
          </Clickable>
        </div>

        {creator && (
          <div className={styles.row}>
            <Avatar src={getDefaultAvatarURL(creator, 20)} size="SIZE_20" aria-label={getDisplayName(creator)} />

            <Text variant="body-sm/normal">
              {intl.format(t.GUILD_EVENT_CREATED_BY_HOOK, {
                usernameHook: (_, key) => <strong key={key}>{getDisplayName(creator)}</strong>,
              })}
            </Text>
          </div>
        )}

        {event.description && (
          <EventDescription className={styles.description} text={event.description} guildId={guild.id} />
        )}
      </div>

      {event.recurrence_rule && (
        <div className={styles.series}>
          <OccurrenceList details={details} selectedId={occurrenceId} onSelect={onSelectOccurrence} />
        </div>
      )}
    </div>
  );
};
