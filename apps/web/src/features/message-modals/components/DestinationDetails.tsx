import type { ReactNode } from 'react';
import { Text } from 'discord-mana';
import {
  getDestinationName,
  type ChannelDestination,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { getDisplayName, getUserTag } from '@/shared/lib/userNames';
import styles from './DestinationDetails.module.css';

const Muted = ({ children }: { children: ReactNode }) => (
  <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
    {children}
  </Text>
);

const ThreadParent = ({ parent, lastMessageAt }: Required<Pick<ChannelDestination, 'parent'>> & ChannelDestination) => (
  <div className={styles.parent}>
    <ChannelIcon channel={parent} size="custom" width={12} height={12} />

    <Text variant="body-xs/medium" color="text-subtle" lineClamp={1}>
      {parent.name}
      {lastMessageAt && ` • ${lastMessageAt.toLocaleDateString()}`}
    </Text>
  </div>
);

const Place = ({ destination }: { destination: Destination }) => {
  switch (destination.type) {
    case 'user':
      return <Muted>{getUserTag(destination.user)}</Muted>;

    case 'group':
      return destination.channel.name ? <Muted>{destination.recipients.map(getDisplayName).join(', ')}</Muted> : null;

    case 'channel':
      return destination.parent ? (
        <ThreadParent {...destination} parent={destination.parent} />
      ) : (
        <Muted>{destination.guild?.name}</Muted>
      );
  }
};

interface DestinationDetailsProps {
  destination: Destination;

  /** Shown instead of where it is. */
  problem?: string;
}

/** A destination's name with where it is under it. */
export const DestinationDetails = ({ destination, problem }: DestinationDetailsProps) => (
  <div className={styles.details}>
    <Text tag="strong" variant="body-md/semibold" color={problem ? 'text-muted' : undefined} lineClamp={1}>
      {getDestinationName(destination)}
    </Text>

    {problem ? (
      <Text variant="body-xs/normal" color="text-muted" lineClamp={2}>
        {problem}
      </Text>
    ) : (
      <Place destination={destination} />
    )}
  </div>
);
