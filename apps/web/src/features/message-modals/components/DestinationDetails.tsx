import { getSnowflakeTime } from '@discord/core';
import { ForumIcon, Text, TextIcon, tokens } from 'discord-mana';
import { ChannelType } from 'discord-api-types/v10';
import {
  getDestinationName,
  getDestinationPlace,
  type ChannelDestination,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import type { DestinationProblem } from '@/features/message-modals/lib/forwardProblem';
import { formatShortDate } from '@/shared/lib/formatShortDate';
import styles from './DestinationDetails.module.css';

const ThreadPlace = ({ channel, parent }: ChannelDestination) => {
  const ParentIcon = parent?.type === ChannelType.GuildForum ? ForumIcon : TextIcon;
  const { last_message_id: lastMessageId } = channel;

  return (
    <div className={styles.thread}>
      <ParentIcon className={styles.icon} color={tokens.colors.TEXT_SUBTLE} />

      <Text variant="body-xs/medium" color="text-subtle" lineClamp={1}>
        {parent?.name}
      </Text>

      {lastMessageId && (
        <>
          <Text className={styles.separator} variant="body-xs/medium" color="text-subtle">
            •
          </Text>

          <Text variant="body-xs/medium" color="text-subtle">
            {formatShortDate(getSnowflakeTime(lastMessageId))}
          </Text>
        </>
      )}
    </div>
  );
};

const isInThread = (destination: Destination): destination is ChannelDestination => {
  return destination.type === 'channel' && destination.parent !== undefined;
};

interface DestinationDetailsProps {
  destination: Destination;
  isDisabled?: boolean;

  /** Shown instead of where it is. */
  problem?: DestinationProblem;
}

/** A destination's name with where it is under it. */
export const DestinationDetails = ({ destination, isDisabled = false, problem }: DestinationDetailsProps) => {
  const place = problem?.text ?? getDestinationPlace(destination);
  const content = !problem && isInThread(destination) ? <ThreadPlace {...destination} /> : place;

  return (
    <div className={styles.details}>
      <Text tag="strong" variant="body-md/semibold" color={isDisabled ? 'text-muted' : undefined} lineClamp={1}>
        {getDestinationName(destination)}
      </Text>

      {content && (
        <Text variant="body-xs/normal" color="text-muted" lineClamp={problem?.lines ?? 1}>
          {content}
        </Text>
      )}
    </div>
  );
};
