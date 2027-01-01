import { ArrowAngleRightUpIcon, MessageFlags, showToast, tokens, type APIMessage } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { sendMessage } from './actions';
import { hasSlowmode, type Destination } from './destinations';
import { forwardModals } from './forwardModals';

const FORWARD_TYPE = 1;
const SILENT_PREFIX = '@silent';

/** Forwards only these, for a message with several. */
export interface ForwardSelection {
  attachmentIds?: string[];
  embedIndices?: number[];
}

export interface ForwardReference {
  type: typeof FORWARD_TYPE;
  message_id: string;
  channel_id: string;
  guild_id?: string;
  forward_only?: { attachment_ids?: string[]; embed_indices?: number[] };
}

const createReference = (message: APIMessage, selection?: ForwardSelection): ForwardReference => ({
  type: FORWARD_TYPE,
  message_id: message.id,
  channel_id: message.channel_id,
  guild_id: message.guild_id,
  forward_only: selection && { attachment_ids: selection.attachmentIds, embed_indices: selection.embedIndices },
});

/** `@silent` in front of a message sends it without a notification. */
const parseComment = (comment: string) => {
  const text = comment.trim();

  return text.startsWith(`${SILENT_PREFIX} `)
    ? { content: text.slice(SILENT_PREFIX.length).trim(), flags: MessageFlags.SuppressNotifications }
    : { content: text, flags: 0 };
};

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
  const { content, flags } = parseComment(comment);

  await sendMessage(channelId, { message_reference: createReference(message, selection), flags });

  if (content && !hasSlowmode(destination)) {
    await sendMessage(channelId, { content, flags });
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
