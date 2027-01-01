import type { ActionContext } from '@core/actions/context';
import { parseSilent } from '@core/actions/messages/toMessageBody';
import type { Uploader } from '@core/actions/uploads';
import { ChannelType, MessageFlags, Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import { getDefaultAutoArchive } from '@core/lib';
import type { Message, NewPost, NewThread } from '@core/types';

const getType = (parentType: ChannelType | undefined, isPrivate: boolean) => {
  if (parentType === ChannelType.GuildAnnouncement) {
    return ChannelType.AnnouncementThread;
  }

  return isPrivate ? ChannelType.PrivateThread : ChannelType.PublicThread;
};

export const createCreatingActions = ({ rest, dispatcher, stores }: ActionContext, uploader: Uploader) => {
  const getChannel = (channelId: string) => stores.channels.getState().channels[channelId];

  const toBody = (channelId: string, { name, autoArchiveDuration, slowmode }: Omit<NewThread, 'isPrivate'>) => {
    const channel = getChannel(channelId);

    return {
      name,
      auto_archive_duration: autoArchiveDuration ?? (channel && getDefaultAutoArchive(channel)),
      rate_limit_per_user: slowmode,
    };
  };

  /** Returns its id. The event usually comes first, but the app goes there now. */
  const add = (thread: RawChannel) => {
    if (!getChannel(thread.id)) {
      dispatcher.dispatch('THREAD_CREATE', { ...thread, newly_created: true });
    }

    return thread.id;
  };

  return {
    /** Without a message, the thread starts empty. Returns its id. */
    create: async (channelId: string, { isPrivate = false, ...thread }: NewThread, message?: Pick<Message, 'id'>) => {
      const path = message ? Routes.threads.fromMessage(channelId, message.id) : Routes.threads.all(channelId);
      const type = getType(getChannel(channelId)?.type, isPrivate);

      return add(await rest.post<RawChannel>(path, { body: { ...toBody(channelId, thread), type } }));
    },

    /** Makes a post in a forum. Returns its id. */
    createPost: async (
      forumId: string,
      { tagIds = [], message, ...thread }: NewPost,
      onProgress: (progress: number) => void = () => undefined,
    ) => {
      const { files = [], stickers = [] } = message;
      const { content, isSilent } = parseSilent(message.content);
      const attachments = files.length > 0 ? await uploader.finish(forumId, files, onProgress) : undefined;

      const body = {
        ...toBody(forumId, thread),
        applied_tags: tagIds,
        message: {
          content,
          sticker_ids: stickers.map(({ id }) => id),
          flags: isSilent || message.isSilent ? MessageFlags.SuppressNotifications : undefined,
          attachments,
        },
      };

      const post = await rest.post<RawChannel & { message?: Message }>(Routes.threads.all(forumId), {
        query: { use_nested_fields: true },
        body,
      });

      const { message: firstMessage, ...created } = post;

      add(created);
      uploader.forget(files.flatMap(({ uploadId }) => uploadId ?? []));

      if (firstMessage) {
        dispatcher.dispatch('MESSAGE_PREVIEWS_LOADED', { first: { [post.id]: firstMessage } });
      }

      return post.id;
    },
  };
};
