import { intl, t } from '@discord/i18n';
import { ArrowAngleRightUpIcon, showToast, tokens, type APIMessage } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { hasSlowmode, type Destination } from './destinations';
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
  selected: Destination[];
  selection?: ForwardSelection;

  /** Sent as its own message after the forwarded one, where slowmode doesn't stop it. */
  comment: string;

  /** What could be picked, to offer the same again when it failed. */
  destinations?: Destination[];

  /** Called when there's a channel for every destination, before anything is sent. */
  onReady: (channelIds: string[]) => void;
}

const forwardTo = async (
  destination: Destination,
  channelId: Promise<string>,
  { message, selection, comment }: ForwardOptions,
) => {
  const [result] = await client.messages.forward(message, [await channelId], {
    ...selection,
    comment: hasSlowmode(destination) ? undefined : comment,
  });

  if (result.status === 'rejected') {
    throw result.reason;
  }
};

/** Forwards to every destination, and offers to try the ones that failed again. */
export const forwardMessage = async (options: ForwardOptions) => {
  const { message, selected, selection, destinations, onReady } = options;

  const channels = selected.map(getDestinationChannelId);
  const found = await Promise.allSettled(channels);

  onReady(found.flatMap((channel) => (channel.status === 'fulfilled' ? [channel.value] : [])));

  const results = await Promise.allSettled(
    selected.map((destination, index) => forwardTo(destination, channels[index], options)),
  );

  const failed = selected.filter((_, index) => results[index].status === 'rejected');

  if (failed.length > 0) {
    await forwardModals.forwardFailed.open({ message, failed, selection, destinations });

    return;
  }

  showToast({
    text: intl.string(t.MESSAGE_FORWARD_SUCCESS),
    icon: ArrowAngleRightUpIcon,
    iconColor: tokens.colors.ICON_FEEDBACK_POSITIVE,
  });
};
