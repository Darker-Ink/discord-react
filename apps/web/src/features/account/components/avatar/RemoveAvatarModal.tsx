import { ConfirmModal, type ModalRenderProps } from 'discord-mana';
import { ProTip } from '@/shared/components/ProTip';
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

    <ProTip>You can hold down shift when removing an avatar to bypass this confirmation entirely.</ProTip>
  </ConfirmModal>
);
