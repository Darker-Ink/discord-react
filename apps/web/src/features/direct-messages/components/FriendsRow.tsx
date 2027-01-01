import { RelationshipType } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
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
      label={[intl.string(t.FRIENDS), requestCount > 0 && intl.data.formatNumber(requestCount)]
        .filter(Boolean)
        .join(' ')}
      height={height}
      isSelected={isSelected}
      trailing={requestCount > 0 && <NumberBadge className={styles.badge} count={requestCount} aria-hidden />}
    >
      <FriendsIcon className={styles.icon} size="custom" color="currentColor" />

      <Text variant="body-md/medium" color="none">
        {intl.string(t.FRIENDS)}
      </Text>
    </ListRow>
  );
};
