import { intl, t } from '@discord-react/intl';
import { ConfirmModal, Text, type ModalRenderProps } from 'discord-mana';
import { getRecentAvatarUrl } from '@/features/account/lib/recentAvatars';
import type { RecentAvatar } from '@discord-react/core';
import styles from './RemoveAvatarModal.module.css';

export interface RemoveAvatarModalProps extends ModalRenderProps {
  userId: string;
  avatar: RecentAvatar;
  onRemove: () => Promise<unknown>;
}

export const RemoveAvatarModal = ({ userId, avatar, onRemove, ...props }: RemoveAvatarModalProps) => (
  <ConfirmModal
    {...props}
    size="sm"
    title="Remove Avatar"
    subtitle="Are you sure you want to remove this avatar?"
    confirmText="Remove it please!"
    onConfirm={onRemove}
  >
    <img
      className={styles.avatar}
      src={getRecentAvatarUrl(userId, avatar, { size: 240 })}
      alt={avatar.description ?? ''}
    />

    <Text variant="body-sm/medium" color="text-feedback-positive">
      {intl.string(t.RECENT_AVATARS_PROTIP_HEADING)}
    </Text>

    <Text variant="body-xs/normal" color="text-subtle">
      {intl.string(t.RECENT_AVATARS_PROTIP_HOLD_SHIFT_DELETE)}
    </Text>
  </ConfirmModal>
);
