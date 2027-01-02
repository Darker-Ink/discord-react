import type { Message } from '@discord/core';
import { isSystemMessage, MessageFlags, MessageType, UndocumentedMessageType } from 'discord-mana';
import { canForward } from './canForward';

/** What the user can do in the channel. */
export interface ChannelAbilities {
  canSend: boolean;
  canAddReactions: boolean;

  /** Joining in with reactions that are already there doesn't need a permission. */
  canUseReactions: boolean;

  canManageMessages: boolean;

  /** To the channels that follow this one. */
  canPublish: boolean;

  canPin: boolean;
  canStartThreads: boolean;
  canReadHistory: boolean;

  /** Not for people who only look around in a server. */
  canJoinThreads: boolean;

  /** They only look around in the server, where a click on a reaction or poll says how to join. */
  isVisitor: boolean;
}

export interface MessageAbilities {
  canReply: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canPin: boolean;
  canReact: boolean;
  canForward: boolean;
  canPublish: boolean;
  canReport: boolean;
  canSuppressEmbeds: boolean;
  canChangeAttachments: boolean;
  canEndPoll: boolean;
  canStartThread: boolean;
}

const REPLYABLE = new Set<number>([
  MessageType.Default,
  MessageType.UserJoin,
  MessageType.Reply,
  MessageType.ChatInputCommand,
  MessageType.ContextMenuCommand,
  MessageType.AutoModerationAction,
  MessageType.RoleSubscriptionPurchase,
  MessageType.GuildApplicationPremiumSubscription,
  MessageType.GuildIncidentAlertModeEnabled,
  MessageType.GuildIncidentAlertModeDisabled,
  MessageType.GuildIncidentReportRaid,
  MessageType.GuildIncidentReportFalseAlarm,
  MessageType.PollResult,
]);

/** Discord doesn't let anyone delete these. */
const UNDELETABLE = new Set<number>([
  MessageType.RecipientAdd,
  MessageType.RecipientRemove,
  MessageType.Call,
  MessageType.ChannelNameChange,
  MessageType.ChannelIconChange,
  MessageType.ThreadStarterMessage,
  UndocumentedMessageType.PremiumReferral,
  UndocumentedMessageType.ChatWallpaperSet,
  UndocumentedMessageType.ChatWallpaperRemoved,
  UndocumentedMessageType.PremiumGroupInvite,
]);

const EDITABLE = new Set<number>([MessageType.Default, MessageType.Reply]);

const isEditable = ({ type, flags = 0, poll, message_snapshots: forwarded = [] }: Message) => {
  return EDITABLE.has(type) && !poll && forwarded.length === 0 && (flags & MessageFlags.IsVoiceMessage) === 0;
};

const isPublishable = ({ type, poll, message_reference: reference }: Message) => {
  return type === MessageType.Default && !poll && !reference;
};

/** Without its embeds it would be empty. Discord doesn't count attachments. */
const hasMoreThanEmbeds = ({ content, activity, sticker_items, components, message_snapshots, poll }: Message) => {
  const lists = [sticker_items, components, message_snapshots];

  return Boolean(content || activity || poll) || lists.some((list) => list && list.length > 0);
};

const hasOpenPoll = ({ poll }: Message) => {
  return Boolean(poll && !poll.results?.is_finalized && (!poll.expiry || Date.parse(poll.expiry) > Date.now()));
};

const NOTHING: MessageAbilities = {
  canReply: false,
  canEdit: false,
  canDelete: false,
  canPin: false,
  canReact: false,
  canForward: false,
  canPublish: false,
  canReport: false,
  canSuppressEmbeds: false,
  canChangeAttachments: false,
  canEndPoll: false,
  canStartThread: false,
};

export const getAbilities = (message: Message, channel: ChannelAbilities, viewerId: string): MessageAbilities => {
  const { type, author, attachments, embeds, flags = 0, sendState } = message;

  // Only the user has these, Discord doesn't know them.
  if (sendState || flags & MessageFlags.Ephemeral) {
    return NOTHING;
  }

  const isOwn = author.id === viewerId;
  const canModerate = channel.canManageMessages || (isOwn && type !== MessageType.AutoModerationAction);

  return {
    canReply: channel.canSend && REPLYABLE.has(type),
    canEdit: channel.canSend && isOwn && isEditable(message),
    canDelete: canModerate && !UNDELETABLE.has(type),
    canPin: channel.canPin && !isSystemMessage(message),
    canReact: channel.canAddReactions,
    canForward: canForward(message),
    canPublish: channel.canPublish && (isOwn || channel.canManageMessages) && isPublishable(message),
    canReport: !isOwn && !isSystemMessage(message),
    canSuppressEmbeds: canModerate && embeds.length > 0 && hasMoreThanEmbeds(message),
    canChangeAttachments: isOwn && attachments.length > 0,
    canEndPoll: isOwn && hasOpenPoll(message),
    canStartThread: channel.canStartThreads && !isSystemMessage(message) && !(flags & MessageFlags.HasThread),
  };
};
