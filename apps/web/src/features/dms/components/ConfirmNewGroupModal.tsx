import { intl, t } from '@discord/i18n';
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
      title={intl.string(t.GROUP_DM_INVITE_CONFIRM)}
      subtitle={intl.string(t.GROUP_DM_INVITE_CONFIRM_DESCRIPTION)}
      confirmText={intl.string(t.GROUP_DM_INVITE_CONFIRM_BUTTON)}
      variant="primary"
      onConfirm={onConfirm}
      input={
        <Text className={styles.label} variant="body-md/normal">
          {intl.string(t.GROUP_DM_INVITE_SELECT_EXISTING)}
        </Text>
      }
    >
      {groups
        .toSorted((a, b) => getLastActivity(b) - getLastActivity(a))
        .map((group) => (
          <Clickable key={group.id} className={styles.group} onClick={() => openGroup(group.id)}>
            <Avatar src={getGroupPictureURL(group, 24)} size="SIZE_24" aria-label={getGroupName(group)} />

            <Text tag="span" variant="body-sm/medium" color="text-strong">
              {getGroupName(group)}
            </Text>

            <span className={styles.time}>{timeAgo(getLastActivity(group))}</span>
          </Clickable>
        ))}
    </ConfirmModal>
  );
};
