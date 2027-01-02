import type { Channel, Message, OutgoingFile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ForumPost,
  MessageMarkdownRendererContext,
  Modal,
  renderMessageMarkdown,
  TextButton,
  type APIForumChannel,
  type APIForumPostThread,
  type APIMessage,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import styles from './AddPostMediaModal.module.css';

interface AddPostMediaModalProps extends ModalRenderProps {
  post: Channel;
  forum: Channel;
  firstMessage: Message;

  /** The first file of the message that's about to be sent. */
  file: OutgoingFile;

  /** Uploads the files and adds them to the first message. */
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
  file: { file, isSpoiler = false },
  onAdd,
  onSkip,
  onClose,
  ...props
}: AddPostMediaModalProps) => {
  const url = useObjectUrl(file);
  const { submit, isPending, error } = useSubmit(onAdd, onClose);
  const resolvers = useRowResolvers(firstMessage, forum.guild_id ?? null);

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
      <div inert>
        <ResolversProvider resolvers={resolvers}>
          <MessageMarkdownRendererContext.Provider value={renderMessageMarkdown}>
            <ForumPost
              className={styles.post}
              thread={post as unknown as APIForumPostThread}
              parentChannel={forum as unknown as APIForumChannel}
              firstMessage={firstMessage as unknown as APIMessage}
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
        </ResolversProvider>
      </div>
    </Modal>
  );
};
