import type { ReactNode } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { Anchor, Text } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';
import { getChannelLabel, isThread, type ChannelSummary } from '@/shared/lib/channels';
import { pluralize } from '@/shared/lib/pluralize';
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
    return 'Delete Category';
  }

  return isThread(type) ? 'Delete Thread' : 'Delete Channel';
};

const EventNote = ({ count }: { count: number }) => (
  <Text variant="body-md/normal">
    There {count === 1 ? 'is ' : 'are '}
    <strong>{count}</strong> {count === 1 ? 'Event' : 'Events'} associated with this channel. Deleting this channel will
    also delete the {count === 1 ? 'Event' : 'Events'}.
  </Text>
);

const SubscriberNote = ({ count }: { count: number }) => (
  <>
    You have <strong>{pluralize(count, 'subscriber')}</strong> that will lose access to this channel.{' '}
  </>
);

interface DeletedPost {
  post: Pick<ChannelSummary, 'id' | 'name'>;

  /** Without this only the message goes, because others have already replied. */
  canDeletePost: boolean;

  hasReplies: boolean;
}

const describePost = ({ post, canDeletePost, hasReplies }: DeletedPost) => {
  if (!canDeletePost) {
    return 'Are you sure you want to delete your message? Since other members have replied to your post, only your original message will be deleted. This cannot be undone.';
  }

  return (
    <>
      Are you sure you want to delete <strong>{post.name}</strong>?{' '}
      {hasReplies && 'All message replies will also be deleted. '}This cannot be undone.
    </>
  );
};

/** What still needs the channel. */
export type DeletionBlocker = 'onboarding' | 'todo' | 'resource' | 'updates';

const BLOCKERS: Record<DeletionBlocker, (linkTo: (page: string) => ReactNode) => ReactNode> = {
  onboarding: () => 'Deleting this channel will make your server incompatible with Community Onboarding.',

  todo: (linkTo) => (
    <>You must remove or replace the To Do in {linkTo('Onboarding')} before this channel can be deleted.</>
  ),

  resource: (linkTo) => (
    <>You must remove or replace the Resource in {linkTo('Onboarding')} before this channel can be deleted.</>
  ),

  updates: (linkTo) => (
    <>
      Community Servers are required to have a Community Updates channel where Discord can send important community
      server updates. You must designate another inside {linkTo('Overview')} before this channel can be deleted.
    </>
  ),
};

interface BlockedDeletion {
  blocker: DeletionBlocker;

  /** Opens the settings page the link is about. */
  onOpenSettings: () => void;
}

export const deleteConfirms = {
  deleteChannel: defineConfirm(({ channel, eventCount = 0, subscriberCount = 0 }: DeletedChannel) => {
    const title = getTitle(channel.type);

    return {
      size: 'sm',
      title,
      subtitle: (
        <>
          Are you sure you want to delete <strong>{getChannelLabel(channel)}</strong>?{' '}
          {subscriberCount > 0 && <SubscriberNote count={subscriberCount} />}
          This cannot be undone.
        </>
      ),
      children: eventCount > 0 && <EventNote count={eventCount} />,
      confirmText: title,
      onConfirm: () => client.channels.delete(channel.id),
    };
  }),

  deletePost: defineConfirm((props: DeletedPost) => {
    const { post, canDeletePost } = props;
    const title = canDeletePost ? 'Delete Post' : 'Delete Message';

    return {
      title,
      subtitle: describePost(props),
      confirmText: title,
      
onConfirm: () =>
        canDeletePost ? client.channels.delete(post.id) : client.messages.delete({ channel_id: post.id, id: post.id }),
    };
  }),

  cannotDeleteChannel: defineAlert(({ blocker, onOpenSettings }: BlockedDeletion) => ({
    title: 'Cannot Delete Channel',

    subtitle: BLOCKERS[blocker]((page) => (
      <Anchor onClick={onOpenSettings}>Server Settings &gt; Community &gt; {page}</Anchor>
    )),
  })),
};
