import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import type { Conversation } from '@/features/dms/lib/startConversation';
import { getUserTag } from '@/shared/lib/names';

interface AddFriendsFirstModalProps extends ModalRenderProps {
  conversation?: Conversation;

  /** The other person of the DM was asked already. */
  hasSentRequest?: boolean;

  onSendRequest: (username: string) => void;
  onAddFriends: () => void;
}

/** What's in the way of a group for someone without servers: nobody to pick, or a DM with someone who isn't a friend. */
export const AddFriendsFirstModal = ({
  conversation,
  hasSentRequest = false,
  onSendRequest,
  onAddFriends,
  onClose,
  ...props
}: AddFriendsFirstModalProps) => {
  const closeAnd = (action: () => void) => () => {
    void onClose();
    action();
  };

  if (conversation && !conversation.isGroup) {
    const [stranger] = conversation.recipients;

    return (
      <Modal
        {...props}
        onClose={onClose}
        title={intl.string(t.GROUP_DM_ADD_FRIENDS)}
        subtitle={intl.format(t.GROUP_DM_INVITE_NOT_FRIENDS, { username: stranger.username })}
        actions={[
          {
            text: intl.string(hasSentRequest ? t.ADD_FRIEND_BUTTON_AFTER : t.ADD_FRIEND_BUTTON),
            variant: 'primary',
            disabled: hasSentRequest,
            onClick: closeAnd(() => onSendRequest(getUserTag(stranger))),
          },
        ]}
      />
    );
  }

  return (
    <Modal
      {...props}
      onClose={onClose}
      title={intl.string(conversation ? t.INVITE_TO_GROUP_DM : t.NEW_MESSAGE)}
      subtitle={intl.string(t.ADD_FRIENDS_TO_START_MESSAGING)}
      actions={[{ text: intl.string(t.ADD_FRIEND), variant: 'primary', onClick: closeAnd(onAddFriends) }]}
    />
  );
};
