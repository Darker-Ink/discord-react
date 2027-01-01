import { intl, t } from '@discord/i18n';
import {
  ForumPost,
  MessageMarkdownRendererContext,
  Modal,
  TextButton,
  renderMessageMarkdown,
  type APIForumChannel,
  type APIForumPostThread,
  type APIMessage,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import styles from './AddPostMediaModal.module.css';

interface AddPostMediaModalProps extends ModalRenderProps {
  post: APIForumPostThread;
  forum: APIForumChannel;
  firstMessage: APIMessage;

  /** The image or video in the message that's about to be sent. */
  file: File;

  isSpoiler?: boolean;

  /** Uploads the file and adds it to the first message. */
  onAdd: () => unknown;

  /** Sends the message as it is. */
  onSkip: () => void;
}

const SIZE = 72;

/** Asks whether a picture in a reply should become the thumbnail of the post. */
export const AddPostMediaModal = ({
  post,
  forum,
  firstMessage,
  file,
  isSpoiler = false,
  onAdd,
  onSkip,
  onClose,
  ...props
}: AddPostMediaModalProps) => {
  const url = useObjectUrl(file);
  const { submit, isPending, error } = useSubmit(onAdd, onClose);

  const skip = () => {
    onSkip();
    onClose();
  };

  return (
    <Modal
      {...props}
      onClose={onClose}
      title={intl.string(t.FORUM_ADD_MEDIA_TO_ORIGINAL_POST_TITLE_V2)}
      subtitle={intl.string(t.FORUM_ADD_MEDIA_TO_ORIGINAL_POST_DESCRIPTION_V2)}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actionBarInput={
        <TextButton variant="secondary" text={intl.string(t.CANCEL)} disabled={isPending} onClick={onClose} />
      }
      actions={[
        {
          text: intl.string(t.FORUM_ADD_MEDIA_TO_ORIGINAL_POST_DONT_ADD),
          variant: 'secondary',
          disabled: isPending,
          onClick: skip,
        },
        {
          text: intl.string(t.FORUM_ADD_MEDIA_TO_ORIGINAL_POST_ADD),
          variant: 'primary',
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    >
      <div inert className={styles.preview}>
        <MessageMarkdownRendererContext.Provider value={renderMessageMarkdown}>
          <ForumPost
            thread={post}
            parentChannel={forum}
            firstMessage={firstMessage}
            overrideMedia={
              url
                ? {
                    type: 'attachment',
                    src: url,
                    width: SIZE,
                    height: SIZE,
                    spoiler: isSpoiler,
                    isVideo: file.type.startsWith('video/'),
                    srcIsAnimated: false,
                  }
                : undefined
            }
          />
        </MessageMarkdownRendererContext.Provider>
      </div>
    </Modal>
  );
};
