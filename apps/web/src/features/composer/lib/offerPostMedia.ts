import { isForum, type Channel, type Message, type OutgoingFile } from '@discord/core';
import { channelModals } from '@/features/channels';
import { client } from '@/shared/lib/client';

const MEDIA = /^(image|video)\//;

const hasMedia = ({ attachments }: Message) => {
  return attachments.some(({ content_type: type, width }) => MEDIA.test(type ?? '') || Boolean(width));
};

/** The post's first message, when it's still waiting for a picture: nobody answered, and there's none in it. */
const getBareMessage = ({ id, owner_id: ownerId }: Channel) => {
  const { messages, messagePreviews, currentUser } = client.stores;
  const first = messages.getState().histories[id]?.messages.find((message) => message.id === id);
  const isOwn = ownerId === currentUser.getState().user?.id;
  const hasAnswers = (messagePreviews.getState().counts[id] ?? 0) > 0;

  return isOwn && !hasAnswers && first && !hasMedia(first) ? first : null;
};

/**
 * Asks whether the files of the first answer in the user's own post should go into the post, where the forum shows
 * them. Resolves with whether the answer still has to be sent.
 */
export const offerPostMedia = (post: Channel, files: OutgoingFile[]) => {
  const forum = client.stores.channels.getState().channels[post.parent_id ?? ''];
  const firstMessage = forum && isForum(forum) ? getBareMessage(post) : null;

  if (!firstMessage || !files.some(({ file }) => MEDIA.test(file.type))) {
    return Promise.resolve(true);
  }

  return new Promise<boolean>((resolve) => {
    void channelModals.addPostMedia.open(
      {
        post,
        forum,
        firstMessage,
        file: files[0],

        onAdd: async () => {
          await client.messages.addAttachments(firstMessage, files);
          client.uploads.take(post.id);
        },

        onSkip: () => resolve(true),
      },
      { onCloseCallback: () => resolve(false) },
    );
  });
};
