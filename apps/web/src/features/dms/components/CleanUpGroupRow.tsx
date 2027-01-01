import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Checkbox, Clickable, FocusRing, Text, useListItem } from 'discord-mana';
import { getGroupName, type GroupSummary } from '@/features/dms/lib/groups';
import { GroupPicture } from '@/shared/components/GroupAvatar';
import styles from './CleanUpGroupRow.module.css';

interface CleanUpGroupRowProps {
  group: GroupSummary;
  isSelected: boolean;

  /** No more groups can be picked. */
  isDisabled: boolean;

  onToggle: () => void;
}

export const CleanUpGroupRow = ({ group, isSelected, isDisabled, onToggle }: CleanUpGroupRowProps) => {
  const listItemProps = useListItem(group.id);

  return (
    <FocusRing offset={{ right: 4, bottom: 4 }}>
      <Clickable
        {...listItemProps}
        role="checkbox"
        aria-checked={isSelected}
        aria-disabled={isDisabled}
        className={clsx(styles.row, isDisabled && styles.disabled)}
        onClick={isDisabled ? undefined : onToggle}
      >
        <div className={styles.icon}>
          <GroupPicture group={group} people={group.recipients} />
        </div>

        <div className={styles.names}>
          <Text variant="body-md/semibold" color={isDisabled ? 'text-muted' : 'text-default'} lineClamp={1}>
            {getGroupName(group)}
          </Text>

          <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
            {intl.formatToPlainString(t.GROUP_DM_MEMBER_COUNT, { members: group.recipients.length + 1 })}
          </Text>
        </div>

        <Checkbox displayOnly usageVariant="indicator" checked={isSelected} disabled={isDisabled} />
      </Clickable>
    </FocusRing>
  );
};
