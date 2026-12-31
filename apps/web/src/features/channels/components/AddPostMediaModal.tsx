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
      title="Add media to the original post?"
      subtitle="This will add a thumbnail to your post in the list view."
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actionBarInput={<TextButton variant="secondary" text="Cancel" disabled={isPending} onClick={onClose} />}
      actions={[
        { text: "Don't Add", variant: 'secondary', disabled: isPending, onClick: skip },
        { text: 'Add to Post', variant: 'primary', loading: isPending, onClick: () => void submit() },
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
