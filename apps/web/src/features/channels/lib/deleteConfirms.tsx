import { intl, t } from '@discord/i18n';
import { ChannelType } from 'discord-api-types/v10';
import { Text } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';
import { getChannelLabel, isThread, type ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';

interface DeletedChannel {
  channel: ChannelSummary;

  /** Events that take place in the channel. They're deleted with it. */
  eventCount?: number;

  /** People who pay for a role that gives them access. */
  subscriberCount?: number;
}

const getTitle = (type: ChannelType) => {
  if (type === ChannelType.GuildCategory) {
    return intl.string(t.DELETE_CATEGORY);
  }

  return isThread(type) ? intl.string(t.DELETE_THREAD) : intl.string(t.DELETE_CHANNEL);
};

const describeChannel = (channel: ChannelSummary, subscriberCount: number) => {
  const channelName = getChannelLabel(channel);

  return subscriberCount > 0
    ? intl.format(t.GUILD_ROLE_SUBSCRIPTIONS_DELETE_CHANNEL_BODY, {
        channelName,
        numGuildRoleSubscriptionMembers: subscriberCount,
      })
    : intl.format(t.DELETE_CHANNEL_BODY, { channelName });
};

interface DeletedPost {
  post: Pick<ChannelSummary, 'id' | 'type' | 'name'>;

  /** Without this only the message goes, because others have already replied. */
  canDeletePost: boolean;

  hasReplies: boolean;
}

const describePost = ({ post, canDeletePost, hasReplies }: DeletedPost) => {
  if (!canDeletePost) {
    return intl.string(t.DELETE_FORUM_POST_OP_WITH_REPLIES_CONFIRM_BODY);
  }

  return intl.format(hasReplies ? t.DELETE_FORUM_POST_CONFIRM_BODY : t.DELETE_FORUM_POST_OP_CONFIRM_BODY, {
    postName: getChannelLabel(post),
  });
};

/** What still needs the channel. */
export type DeletionBlocker = 'onboarding' | 'todo' | 'resource' | 'updates';

interface BlockedDeletion {
  blocker: DeletionBlocker;

  /** Opens the settings page the link is about. */
  onOpenSettings: () => void;
}

const describeBlocker = ({ blocker, onOpenSettings: onClick }: BlockedDeletion) => {
  switch (blocker) {
    case 'onboarding':
      return intl.string(t.DELETE_DEFAULT_CHANNEL_BODY);

    case 'todo':
      return intl.format(t.DESIGNATE_OTHER_CHANNEL_GUIDE_TODO, { onClick });

    case 'resource':
      return intl.format(t.DESIGNATE_OTHER_CHANNEL_GUIDE_RESOURCE, { onClick });

    case 'updates':
      return intl.format(t.DESIGNATE_OTHER_CHANNEL_WITH_REASON, {
        reason: intl.string(t.DELETE_UPDATES_CHANNEL_BODY),
        onClick,
      });
  }
};

export const deleteConfirms = {
  deleteChannel: defineConfirm(({ channel, eventCount = 0, subscriberCount = 0 }: DeletedChannel) => {
    const title = getTitle(channel.type);

    return {
      size: 'sm',
      title,
      subtitle: describeChannel(channel, subscriberCount),

      children: eventCount > 0 && (
        <Text variant="body-md/normal">
          {intl.format(t.GUILD_EVENT_CHANNEL_DELETE_GUILD_EVENTS, { count: eventCount })}
        </Text>
      ),

      confirmText: title,
      onConfirm: () => void client.channels.delete(channel.id).catch(() => {}),
    };
  }),

  deletePost: defineConfirm((props: DeletedPost) => {
    const { post, canDeletePost } = props;
    const title = canDeletePost ? intl.string(t.DELETE_FORUM_POST) : intl.string(t.DELETE_MESSAGE);

    return {
      size: 'sm',
      title,
      subtitle: describePost(props),
      confirmText: title,

      onConfirm: () => {
        const deletion = canDeletePost
          ? client.channels.delete(post.id)
          : client.messages.delete({ channel_id: post.id, id: post.id });

        void deletion.catch(() => {});
      },
    };
  }),

  cannotDeleteChannel: defineAlert((props: BlockedDeletion) => ({
    title: intl.string(t.CANNOT_DELETE_CHANNEL),
    subtitle: describeBlocker(props),
  })),
};
