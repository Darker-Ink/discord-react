import { useEffect, useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { getRecentAvatarUrl } from '@/features/account/lib/recentAvatars';
import { usePlaysGifs } from '@/shared/hooks/usePlaysGifs';
import type { RecentAvatar } from '@discord/core';
import styles from './RemoveAvatarModal.module.css';

export interface RemoveAvatarModalProps extends ModalRenderProps {
  userId: string;
  avatar: RecentAvatar;
  onRemove: () => Promise<unknown>;

  /** When it's really gone, so that the focus can go somewhere else. */
  onClosed?: () => void;
}

export const RemoveAvatarModal = ({ userId, avatar, onRemove, onClosed, ...props }: RemoveAvatarModalProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const isPlaying = usePlaysGifs(isHovered);
  const { submit, isPending } = useSubmit(onRemove, props.onClose);

  useEffect(() => () => onClosed?.(), [onClosed]);

  return (
    <Modal
      {...props}
      size="sm"
      title={intl.string(t.RECENT_AVATARS_DELETE_CONFIRMATION_TITLE)}
      subtitle={intl.string(t.RECENT_AVATARS_DELETE_CONFIRMATION_BODY)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', disabled: isPending, onClick: props.onClose },
        {
          text: intl.string(t.RECENT_AVATARS_DELETE_CONFIRM),
          variant: 'critical-primary',
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    >
      <img
        className={styles.avatar}
        src={getRecentAvatarUrl(userId, avatar, { size: 120, isPlaying })}
        alt={avatar.description ?? ''}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      />

      <Text variant="body-sm/medium" color="text-feedback-positive">
        {intl.string(t.RECENT_AVATARS_PROTIP_HEADING)}
      </Text>

      <Text variant="body-xs/normal" color="text-subtle">
        {intl.string(t.RECENT_AVATARS_PROTIP_HOLD_SHIFT_DELETE)}
      </Text>
    </Modal>
  );
};
