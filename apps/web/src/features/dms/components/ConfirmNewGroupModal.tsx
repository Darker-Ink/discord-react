import { Avatar, Clickable, ConfirmModal, Text, type ModalRenderProps } from 'discord-mana';
import { getGroupName, getLastActivity, type GroupSummary } from '@/features/dms/lib/groups';
import { getGroupPictureURL } from '@/shared/lib/groupIcons';
import { timeAgo } from '@/shared/lib/timeAgo';
import styles from './ConfirmNewGroupModal.module.css';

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
      input={
        <Text className={styles.label} variant="body-md/normal">
          Existing Groups
        </Text>
      }
    >
      {groups
        .toSorted((a, b) => getLastActivity(b) - getLastActivity(a))
        .map((group) => (
          <Clickable key={group.id} className={styles.group} onClick={() => openGroup(group.id)}>
            <Avatar src={getGroupPictureURL(group, 24)} size="SIZE_24" aria-hidden />

            <Text variant="body-sm/medium" color="text-strong" lineClamp={1}>
              {getGroupName(group)}
            </Text>

            <span className={styles.time}>{timeAgo(getLastActivity(group))}</span>
          </Clickable>
        ))}
    </ConfirmModal>
  );
};
