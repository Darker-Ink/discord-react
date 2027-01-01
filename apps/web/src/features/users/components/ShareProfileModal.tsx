import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Avatar, LinkIcon, Text, getDefaultAvatarURL, showToast, type ModalRenderProps } from 'discord-mana';
import { SendToModal } from '@/features/message-modals/components/SendToModal';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { getProfileLink, sendProfile } from '@/features/users/lib/shareProfile';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';
import styles from './ShareProfileModal.module.css';

const Preview = ({ user }: { user: Person }) => (
  <div className={styles.preview}>
    <Avatar size="SIZE_40" src={getDefaultAvatarURL(user, 40)} aria-label={user.username} />

    <div className={styles.names}>
      <Text variant="body-md/medium" lineClamp={1}>
        {getDisplayName(user)}
      </Text>

      <Text variant="body-sm/medium" color="text-muted" lineClamp={1}>
        {getUserTag(user)}
      </Text>
    </div>
  </div>
);

interface ShareProfileModalProps extends ModalRenderProps {
  user: Person;
}

/** Sends a link to someone's profile. */
export const ShareProfileModal = ({ user, ...props }: ShareProfileModalProps) => {
  const [comment, setComment] = useState('');

  const copyLink = async () => {
    await navigator.clipboard.writeText(getProfileLink(user.id));
    showToast({ text: intl.string(t.COPIED_LINK), variant: 'success' });
  };

  const send = (selected: Destination[]) => sendProfile(user.id, selected, comment, props.onClose);

  return (
    <SendToModal
      {...props}
      title={intl.string(t.SHARE_PROFILE)}
      renderPreview={() => <Preview user={user} />}
      comment={comment}
      onCommentChange={setComment}
      additionalActions={[
        {
          variant: 'secondary',
          icon: LinkIcon,
          'aria-label': intl.string(t.COPY_LINK),
          onClick: () => void copyLink(),
        },
      ]}
      onSend={send}
    />
  );
};
