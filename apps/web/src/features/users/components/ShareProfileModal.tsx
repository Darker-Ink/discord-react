import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Avatar, LinkIcon, Text, getDefaultAvatarURL, showToast, type ModalRenderProps } from 'discord-mana';
import { SendToModal } from '@/features/message-modals/components/SendToModal';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { getProfileLink, sendProfile } from '@/features/users/lib/shareProfile';
import { usePresence } from '@/shared/hooks/usePresence';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';
import styles from './ShareProfileModal.module.css';

const Preview = ({ user }: { user: Person }) => {
  const presence = usePresence(user.id);

  return (
    <div className={styles.preview}>
      <Avatar size="SIZE_40" src={getDefaultAvatarURL(user, 40)} status={presence?.status} aria-label={user.username} />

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
};

interface ShareProfileModalProps extends ModalRenderProps {
  user: Person;

  /** In the order to show them. Everywhere they can send a message when it's left out. */
  destinations?: Destination[];
}

/** Sends a link to someone's profile. */
export const ShareProfileModal = ({ user, destinations, ...props }: ShareProfileModalProps) => {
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
      destinations={destinations}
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
