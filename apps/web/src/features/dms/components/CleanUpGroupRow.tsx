import { Checkbox, Clickable, Text } from 'discord-mana';
import clsx from 'clsx';
import { getGroupName, type GroupSummary } from '@/features/dms/lib/groups';
import { pluralize } from '@/shared/lib/pluralize';
import styles from './CleanUpGroupRow.module.css';
import { GroupAvatar } from '@/shared/components/GroupAvatar';

interface CleanUpGroupRowProps {
  group: GroupSummary;
  isSelected: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

export const CleanUpGroupRow = ({ group, isSelected, isDisabled, onToggle }: CleanUpGroupRowProps) => (
  <Clickable
    role="checkbox"
    aria-checked={isSelected}
    aria-disabled={isDisabled}
    className={clsx(styles.row, isDisabled && styles.disabled)}
    onClick={onToggle}
  >
    <GroupAvatar group={group} recipients={group.recipients} />

    <div className={styles.names}>
      <Text variant="body-md/medium" color="text-strong" lineClamp={1}>
        {getGroupName(group)}
      </Text>

      <Text variant="body-xs/normal" color="text-muted">
        {pluralize(group.recipients.length + 1, 'Member')}
      </Text>
    </div>

    <Checkbox displayOnly usageVariant="indicator" checked={isSelected} />
  </Clickable>
);
