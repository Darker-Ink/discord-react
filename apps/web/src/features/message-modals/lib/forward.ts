import { ArrowAngleRightUpIcon, showToast, tokens, type APIMessage } from 'discord-mana';
import { client } from '@/shared/lib/client';
import type { Destination } from './destinations';
import { forwardModals } from './forwardModals';

/** Forwards only these, for a message with several. */
export interface ForwardSelection {
  attachmentIds?: string[];
  embedIndices?: number[];
}

/** Creates the DM when there isn't one yet. */
export const getDestinationChannelId = async (destination: Destination) => {
  if (destination.type !== 'user') {
    return destination.channel.id;
  }

  return destination.channelId ?? client.privateChannels.open(destination.user.id);
};

interface ForwardOptions {
  message: APIMessage;
  destinations: Destination[];
  selection?: ForwardSelection;

  /** Sent as its own message after the forwarded one. */
  comment: string;
}

const forwardTo = async (destination: Destination, { message, selection, comment }: ForwardOptions) => {
  const channelId = await getDestinationChannelId(destination);
  const [result] = await client.messages.forward(message, [channelId], { comment, ...selection });

  if (result.status === 'rejected') {
    throw result.reason;
  }
};

/** Forwards to every destination, and offers to try the ones that failed again. */
export const forwardMessage = async (options: ForwardOptions) => {
  const { message, destinations, selection } = options;

  const results = await Promise.allSettled(destinations.map((destination) => forwardTo(destination, options)));
  const failed = destinations.filter((_, index) => results[index].status === 'rejected');

  if (failed.length > 0) {
    await forwardModals.forwardFailed.open({ message, destinations: failed, selection });

    return;
  }

  showToast({
    text: 'Message forwarded!',
    icon: ArrowAngleRightUpIcon,
    iconColor: tokens.colors.ICON_FEEDBACK_POSITIVE,
  });
};
