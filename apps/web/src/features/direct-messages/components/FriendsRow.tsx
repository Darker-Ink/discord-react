import { RelationshipType } from '@discord-react/core';
import clsx from 'clsx';
import { FriendsIcon, NumberBadge, Text } from 'discord-mana';
import { ListRow } from '@/shared/components/ListRow';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './FriendsRow.module.css';

interface FriendsRowProps {
  isSelected: boolean;
  height: number;
}

export const FriendsRow = ({ isSelected, height }: FriendsRowProps) => {
  const requestCount = useClientStore('relationships', ({ relationships }) => {
    return Object.values(relationships).filter(({ type }) => type === RelationshipType.IncomingRequest).length;
  });

  return (
    <ListRow
      className={clsx(styles.row, isSelected && styles.selected)}
      href={getChannelPath(null)}
      label={requestCount > 0 ? `Friends, ${requestCount} requests` : 'Friends'}
      height={height}
      isSelected={isSelected}
      trailing={requestCount > 0 && <NumberBadge className={styles.badge} count={requestCount} aria-hidden />}
    >
      <FriendsIcon className={styles.icon} size="custom" color="currentColor" />

      <Text variant="body-md/medium" color="none">
        Friends
      </Text>
    </ListRow>
  );
};
