import {
  MEGABYTE,
  HttpStatus,
  HelpArticle,
  DiscordURL,
  MAX_ATTACHMENTS_SIZE,
  createSnowflake,
  ErrorCode,
  isPrivateChannel,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { addBlockedMedia, getBlockedFiles } from '@/features/sensitive-media';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { sayAsClyde } from '@/shared/lib/clyde';

const isBotDirectMessage = ({ recipient_ids: ids = [] }: Channel) => {
  return ids.length === 1 && client.stores.users.getState().users[ids[0]]?.bot === true;
};

// These have paragraphs, which plain text doesn't keep.
const explainNotDelivered = () => {
  return intl
    .formatToMarkdownString(t.BOT_DM_SEND_FAILED_GENERIC, { helpUrl: helpArticle(HelpArticle.MessageNotDelivered) })
    .trim();
};

const explainFriendsOnly = () => {
  return intl
    .formatToMarkdownString(t.BOT_DM_SEND_FAILED_FRIENDS, { helpUrl: helpArticle(HelpArticle.MessageNotDelivered) })
    .trim();
};

const EXPLANATIONS: Partial<Record<number, (channel: Channel) => string>> = {
  [ErrorCode.NoMutualGuilds]: (channel) => {
    return isBotDirectMessage(channel) ? explainNotDelivered() : explainFriendsOnly();
  },

  [ErrorCode.HarmfulLinkMessageBlocked]: () => {
    return intl.formatToPlainString(t.HARMFUL_LINK_MESSAGE_BLOCKED_ERROR, { helpUrl: DiscordURL.HarmfulLinks });
  },

  [ErrorCode.TotalUploadSizeTooLarge]: () => {
    return intl.formatToPlainString(t.ATTACHMENT_UPLOAD_ABORT_TOTAL_SIZE_BODY, {
      maxSizeMb: MAX_ATTACHMENTS_SIZE / MEGABYTE,
    });
  },

  [ErrorCode.HarmfulLinkBlocked]: () => intl.string(t.HARMFUL_URL_BLOCKED_ERROR),
  [ErrorCode.TooManyThreads]: () => intl.string(t.BOT_DM_TOO_MANY_THREADS),
  [ErrorCode.TooManyAnnouncementThreads]: () => intl.string(t.BOT_DM_TOO_MANY_ANNOUNCEMENT_THREADS),
  [ErrorCode.VerificationRequired]: () => intl.string(t.BOT_REQUIRES_EMAIL_VERIFICATION),
  [ErrorCode.GuildTooBusy]: () => intl.string(t.GUILD_MESSAGE_UPDATE_RATE_LIMIT_EXCEEDED),
  [ErrorCode.OpeningDirectMessagesTooFast]: () => intl.string(t.BOT_DM_RATE_LIMITED),
  [ErrorCode.SendMessagesTemporarilyDisabled]: () => intl.string(t.BOT_DM_SEND_MESSAGE_TEMPORARILY_DISABLED),
  [ErrorCode.CannotMessageGameFriend]: () => intl.string(t.BOT_DM_SEND_MESSAGE_INVALID_FOR_GAME_FRIEND),

  [ErrorCode.CannotMessageOfflineAccount]: () => {
    return intl.string(t.BOT_DM_SEND_MESSAGE_INVALID_OFFLINE_PROVISIONAL_ACCOUNT);
  },

  [ErrorCode.ExplicitContent]: (channel) => {
    return intl.string(
      isPrivateChannel(channel)
        ? t.SENDER_BLOCKED_MEDIA_BOT_DMS_MESSAGE_V2
        : t.SENDER_BLOCKED_MEDIA_BOT_GUILD_MESSAGE_V2,
    );
  },

  [ErrorCode.UploadNotFound]: () => intl.string(t.ATTACHMENT_UPLOAD_ABORT_CLOUD_NOT_FOUND_BODY),
  [ErrorCode.MissingPermissions]: () => intl.string(t.MISSING_PERMISSION_ERROR_BODY),
};

/** These show in their own way. */
const EXPLAINED_ELSEWHERE = new Set<number>([
  ErrorCode.SlowmodeRateLimited,
  ErrorCode.AutomodMessageBlocked,
  ErrorCode.AutomodTitleBlocked,
  ErrorCode.AutomodUnavailable,
]);

const explain = (channel: Channel, code: number) => EXPLANATIONS[code]?.(channel) ?? explainNotDelivered();

/** Clyde says why a message wasn't sent, when Discord didn't want it. Other failures only turn it red. */
client.subscribe('MESSAGE_SEND_FAILED', ({ channelId, error }) => {
  const channel = client.stores.channels.getState().channels[channelId];

  if (!channel || !error?.status || error.status >= HttpStatus.ServerError) {
    return;
  }

  if (EXPLAINED_ELSEWHERE.has(error.code)) {
    return;
  }

  const messageId = createSnowflake();
  const blockedFiles = getBlockedFiles(error.cause);

  if (blockedFiles.length > 0) {
    addBlockedMedia(messageId, blockedFiles);
  }

  sayAsClyde(channelId, explain(channel, error.code), messageId);
});
