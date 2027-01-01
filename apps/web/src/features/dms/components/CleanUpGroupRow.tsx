import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { getGroupName, type GroupSummary } from '@/features/dms/lib/groups';
import { GroupPicture } from '@/shared/components/GroupAvatar';
import { PickRow, type PickRowProps } from '@/shared/components/PickRow';
import styles from './CleanUpGroupRow.module.css';

interface CleanUpGroupRowProps extends Pick<PickRowProps, 'isSelected' | 'isDisabled' | 'position' | 'onToggle'> {
  group: GroupSummary;
}

export const CleanUpGroupRow = ({ group, ...props }: CleanUpGroupRowProps) => {
  const name = getGroupName(group);

  return (
    <PickRow {...props} id={group.id} label={name} icon={<GroupPicture group={group} people={group.recipients} />}>
      <div className={styles.names}>
        <Text
          tag="strong"
          variant="body-md/semibold"
          color={props.isDisabled ? 'text-muted' : 'text-default'}
          lineClamp={1}
        >
          {name}
        </Text>

        <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
          {intl.formatToPlainString(t.GROUP_DM_MEMBER_COUNT, { members: group.recipients.length + 1 })}
        </Text>
      </div>
    </PickRow>
  );
};
