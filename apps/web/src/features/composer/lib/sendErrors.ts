import { ErrorCode, isUnsolvedCaptcha, type Channel } from '@discord-react/core';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { sayAsClyde } from '@/shared/lib/clyde';

const NOT_DELIVERED_ARTICLE = helpArticle('360060145013');
const HARMFUL_LINKS_ARTICLE = 'https://dis.gd/phish';

const NOT_DELIVERED = `Your message could not be delivered.\n\nYou can see the full list of reasons here: ${NOT_DELIVERED_ARTICLE}`;

const HARMFUL_LINK = 'Your message could not be delivered because this message contains a link blocked by Discord.';

const TOO_MANY_THREADS =
  'Your message could not be sent because this server has reached the maximum number of threads. Free up space by archiving a thread.';

const TOO_MANY_ANNOUNCEMENT_THREADS =
  'Your message could not be sent because this server has reached the maximum number of announcement threads. Free up space by archiving a thread.';

const isBotDirectMessage = ({ recipient_ids: ids = [] }: Channel) => {
  return ids.length === 1 && client.stores.users.getState().users[ids[0]]?.bot === true;
};

const EXPLANATIONS: Partial<Record<number, string | ((channel: Channel) => string)>> = {
  [ErrorCode.NoMutualGuilds]: (channel) => {
    return isBotDirectMessage(channel)
      ? 'Your message could not be delivered to this recipient.'
      : `Your message could not be delivered. Send a friend request first and start the conversation once they've accepted.\n\nHere is the full list of reasons why your message could not be delivered: ${NOT_DELIVERED_ARTICLE}`;
  },

  [ErrorCode.TooManyThreads]: TOO_MANY_THREADS,
  [ErrorCode.TooManyAnnouncementThreads]: TOO_MANY_ANNOUNCEMENT_THREADS,
  [ErrorCode.HarmfulLinkBlocked]: HARMFUL_LINK,

  [ErrorCode.HarmfulLinkMessageBlocked]: `${HARMFUL_LINK} You can learn more here: ${HARMFUL_LINKS_ARTICLE}.`,

  [ErrorCode.VerificationRequired]: 'You need to verify your email or phone before you can send messages here.',
  [ErrorCode.GuildTooBusy]: 'Server is too busy, please try again later.',

  [ErrorCode.OpeningDirectMessagesTooFast]:
    'You are sending too many new direct messages. Hold off for a few minutes before trying to message this person again.',

  [ErrorCode.SendMessagesTemporarilyDisabled]:
    'Sending messages to this channel has been temporarily disabled. Try again in a bit.',

  [ErrorCode.CannotMessageGameFriend]:
    'This user does not allow messages from Game Friends in Discord, try sending them a message in-game instead!',

  [ErrorCode.CannotMessageOfflineAccount]: 'This user cannot receive messages while offline.',

  [ErrorCode.TotalUploadSizeTooLarge]: 'Your attachment(s) are too large. Maximum total size is 500 MB.',

  [ErrorCode.UploadNotFound]: "We couldn't find your file upload. Try removing the attachment and adding it again.",

  [ErrorCode.MissingPermissions]: "You don't have permission to do that here.",
};

/** These show in their own way. */
const EXPLAINED_ELSEWHERE = new Set<number>([
  ErrorCode.SlowmodeRateLimited,
  ErrorCode.AutomodMessageBlocked,
  ErrorCode.AutomodTitleBlocked,
  ErrorCode.AutomodUnavailable,
]);

const FIRST_SERVER_ERROR = 500;

const explain = (channel: Channel, code: number) => {
  const explanation = EXPLANATIONS[code] ?? NOT_DELIVERED;

  return typeof explanation === 'function' ? explanation(channel) : explanation;
};

/** Clyde says why a message wasn't sent, when Discord didn't want it. Other failures only turn it red. */
client.subscribe('MESSAGE_SEND_FAILED', ({ channelId, error }) => {
  const channel = client.stores.channels.getState().channels[channelId];

  if (!channel || !error?.status || error.status >= FIRST_SERVER_ERROR || isUnsolvedCaptcha(error)) {
    return;
  }

  if (!EXPLAINED_ELSEWHERE.has(error.code)) {
    sayAsClyde(channelId, explain(channel, error.code));
  }
});
