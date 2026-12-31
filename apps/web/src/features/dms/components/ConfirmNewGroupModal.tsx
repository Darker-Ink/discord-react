import { ConfirmModal, Text, type ModalRenderProps } from 'discord-mana';
import { getGroupName, getLastActivity, type GroupSummary } from '@/features/dms/lib/groups';
import { timeAgo } from '@/shared/lib/timeAgo';
import styles from './ConfirmNewGroupModal.module.css';
import { GroupAvatar } from '@/shared/components/GroupAvatar';

interface ConfirmNewGroupModalProps extends ModalRenderProps {
  /** The ones with the same people. */
  groups: GroupSummary[];

  onConfirm: () => unknown;
  onOpenGroup: (channelId: string) => void;
}

export const ConfirmNewGroupModal = ({ groups, onConfirm, onOpenGroup, ...modalProps }: ConfirmNewGroupModalProps) => {
  const openGroup = (channelId: string) => {
    modalProps.onClose();
    onOpenGroup(channelId);
  };

  return (
    <ConfirmModal
      {...modalProps}
      title="Confirm New Group"
      subtitle="You already have a group with these people! Are you sure you want to create a new one?"
      confirmText="Create Group"
      variant="primary"
      onConfirm={onConfirm}
    >
      <Text className={styles.label} variant="body-md/normal">
        Existing Groups
      </Text>

      {groups
        .toSorted((a, b) => getLastActivity(b) - getLastActivity(a))
        .map((group) => (
          <button key={group.id} type="button" className={styles.group} onClick={() => openGroup(group.id)}>
            <GroupAvatar group={group} recipients={group.recipients} />

            <Text variant="body-sm/medium" color="text-strong" lineClamp={1}>
              {getGroupName(group)}
            </Text>

            <Text variant="body-xs/normal" color="text-muted">
              {timeAgo(getLastActivity(group))}
            </Text>
          </button>
        ))}
    </ConfirmModal>
  );
};
