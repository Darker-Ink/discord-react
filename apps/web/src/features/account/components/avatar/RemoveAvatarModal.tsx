import { intl, t } from '@discord/i18n';
import { ConfirmModal, Text, type ModalRenderProps } from 'discord-mana';
import { getRecentAvatarUrl } from '@/features/account/lib/recentAvatars';
import type { RecentAvatar } from '@discord/core';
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
    title={intl.string(t.RECENT_AVATARS_DELETE_CONFIRMATION_TITLE)}
    subtitle={intl.string(t.RECENT_AVATARS_DELETE_CONFIRMATION_BODY)}
    confirmText={intl.string(t.RECENT_AVATARS_DELETE_CONFIRM)}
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
