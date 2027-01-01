import { isForum, isThread, MessageType, type Channel, type Message } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { UndocumentedMessageType, type APIMessage } from 'discord-mana';
import { getChannelName } from '@/shared/lib/channelNames';
import { client } from '@/shared/lib/client';
import { getChannel, getGuild } from '@/shared/lib/guildData';
import { helpArticle } from '@/shared/lib/helpArticle';
import { getJoinMessage } from '@/shared/lib/joinMessages';
import { getName } from './getName';

const INTEGRATIONS_ARTICLE = helpArticle('15104189280151');

const asIs = (text: string[]) => text;

/** Names have no link or style in plain text. */
const HOOKS = { usernameHook: asIs, otherUsernameHook: asIs, appNameHook: asIs };

interface SystemMessage {
  message: Message;
  channel: Channel;
  author: { username: string } & typeof HOOKS;
}

const describeRecipient = ({ message: { type, mentions, author: user }, author }: SystemMessage) => {
  const other = mentions[0];

  if (!other) {
    return null;
  }

  const values = { ...author, otherUsername: getName(other) };

  if (type === MessageType.RecipientAdd) {
    return intl.formatToPlainString(t.SYSTEM_MESSAGE_RECIPIENT_ADD_HOOK, values);
  }

  return other.id === user.id
    ? intl.formatToPlainString(t.SYSTEM_MESSAGE_RECIPIENT_REMOVE_SELF_HOOK, author)
    : intl.formatToPlainString(t.SYSTEM_MESSAGE_RECIPIENT_REMOVE_HOOK, values);
};

/** Nobody needs to hear about a call that they're in. */
const describeCall = ({ message: { call }, author }: SystemMessage) => {
  const ownId = client.stores.currentUser.getState().user?.id ?? '';

  return call && !call.participants.includes(ownId)
    ? intl.formatToPlainString(t.SYSTEM_MESSAGE_CALL_STARTED_HOOK, author)
    : null;
};

const describeRename = ({ message: { content }, channel, author }: SystemMessage) => {
  const parent = getChannel(channel.parent_id);
  const values = { ...author, channelName: content };

  if (!isThread(channel)) {
    return intl.formatToPlainString(t.SYSTEM_MESSAGE_CHANNEL_NAME_CHANGE2, values);
  }

  return intl.formatToPlainString(
    parent && isForum(parent) ? t.SYSTEM_MESSAGE_FORUM_POST_TITLE_CHANGE2 : t.SYSTEM_MESSAGE_THREAD_NAME_CHANGE2,
    values,
  );
};

const describeJoin = ({ message, author }: SystemMessage) => {
  const { actor } = message as APIMessage;

  if (!message.author.bot) {
    return intl.formatToPlainString(getJoinMessage(message.id), author);
  }

  const app = { ...HOOKS, appName: author.username };

  return actor
    ? intl.formatToPlainString(t.SYSTEM_MESSAGE_GUILD_APP_ADDED_BY_USER_HOOK, {
        ...app,
        username: getName(actor as Message['author']),
      })
    : intl.formatToPlainString(t.SYSTEM_MESSAGE_GUILD_APP_ADDED_HOOK, app);
};

const describeSubscription = ({ message, channel, author }: SystemMessage) => {
  const { role_subscription_data: subscription } = message;
  const months = subscription?.total_months_subscribed ?? 0;
  const isRenewal = subscription?.is_renewal ?? false;

  const values = {
    ...author,
    tierName: subscription?.tier_name,
    guildName: getGuild(channel.guild_id)?.name,
    handleGuildNameClick: undefined,
  };

  if (months === 0) {
    return intl.formatToPlainString(
      isRenewal ? t.SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_RENEW : t.SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_JOIN,
      values,
    );
  }

  return intl.formatToPlainString(
    isRenewal
      ? t.SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_RENEW_WITH_DURATION
      : t.SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_JOIN_WITH_DURATION,
    { ...values, months },
  );
};

const describeApp = ({ message: { type, application }, author }: SystemMessage) => {
  const isAdded = Number(type) === UndocumentedMessageType.PrivateChannelIntegrationAdded;
  const values = { ...author, helpCenterLink: INTEGRATIONS_ARTICLE };

  if (!application) {
    return intl.formatToPlainString(
      isAdded
        ? t.PRIVATE_CHANNEL_INTEGRATION_ADDED_DELETED_APPLICATION
        : t.PRIVATE_CHANNEL_INTEGRATION_REMOVED_DELETED_APPLICATION,
      values,
    );
  }

  return intl.formatToPlainString(
    isAdded ? t.PRIVATE_CHANNEL_INTEGRATION_ADDED : t.PRIVATE_CHANNEL_INTEGRATION_REMOVED,
    { ...values, otherUsername: application.name },
  );
};

const describeAppSubscription = ({ message: { application }, author }: SystemMessage) => {
  return application
    ? intl.formatToPlainString(t.SYSTEM_MESSAGE_APPLICATION_SUBSCRIPTION_PURCHASE, {
        ...author,
        applicationName: application.name,
      })
    : intl.formatToPlainString(t.SYSTEM_MESSAGE_APPLICATION_SUBSCRIPTION_PURCHASE_FROM_DELETED_APPLICATION, author);
};

const describeAutomodAction = ({ message: { embeds, content }, channel }: SystemMessage) => {
  const alert = embeds.find(({ type }) => String(type) === 'auto_moderation_notification');
  const guildName = getGuild(channel.guild_id)?.name;

  if (!alert) {
    return content;
  }

  switch (alert.fields?.find(({ name }) => name === 'notification_type')?.value) {
    case 'activity_alerts_enabled':
      return intl.formatToPlainString(t.GUILD_ACTIVITY_ALERTS_ENABLED_NOTIFICATION, { guildName });

    case 'interaction_blocked':
      return intl.formatToPlainString(t.GUILD_APP_INTERACTION_BLOCKED_NOTIFICATION, { guildName });

    default:
      return intl.formatToPlainString(t.GUILD_SERVER_RAID_ALERT_NOTIFICATION, { guildName });
  }
};

const formatTime = (time: string) => {
  return time && intl.data.formatTime(new Date(time), { hour: 'numeric', minute: '2-digit' });
};

const describeThreadStart = ({ channel, author: { username } }: SystemMessage) => {
  return intl.formatToPlainString(t.THREAD_STARTER_MESSAGE_NOTIFICATION, {
    username,
    threadName: getChannelName(channel),
  });
};

const describeBoost = ({ author }: SystemMessage) => {
  return intl.formatToPlainString(t.SYSTEM_MESSAGE_GUILD_MEMBER_SUBSCRIBED_HOOK, author);
};

/** Other messages have their text in them. */
const DESCRIPTIONS: Partial<Record<number, (message: SystemMessage) => string | null>> = {
  [MessageType.RecipientAdd]: describeRecipient,
  [MessageType.RecipientRemove]: describeRecipient,
  [MessageType.Call]: describeCall,
  [MessageType.ChannelNameChange]: describeRename,

  [MessageType.ChannelIconChange]: ({ author }) =>
    intl.formatToPlainString(t.SYSTEM_MESSAGE_CHANNEL_ICON_CHANGE_HOOK, author),

  [MessageType.ChannelPinnedMessage]: ({ author }) =>
    intl.formatToPlainString(t.SYSTEM_MESSAGE_PINNED_MESSAGE_NO_CTA_FORMATTED_HOOK, author),

  [MessageType.UserJoin]: describeJoin,
  [MessageType.GuildBoost]: describeBoost,
  [MessageType.GuildBoostTier1]: describeBoost,
  [MessageType.GuildBoostTier2]: describeBoost,
  [MessageType.GuildBoostTier3]: describeBoost,
  [MessageType.GuildInviteReminder]: () => intl.string(t.SYSTEM_MESSAGE_INVITE_NOTIFICATION),
  [MessageType.ThreadStarterMessage]: describeThreadStart,
  [MessageType.RoleSubscriptionPurchase]: describeSubscription,
  [MessageType.GuildApplicationPremiumSubscription]: describeAppSubscription,
  [UndocumentedMessageType.PrivateChannelIntegrationAdded]: describeApp,
  [UndocumentedMessageType.PrivateChannelIntegrationRemoved]: describeApp,
  [MessageType.AutoModerationAction]: describeAutomodAction,

  [MessageType.GuildIncidentAlertModeEnabled]: ({ message: { content }, channel, author }) =>
    intl.formatToPlainString(t.GUILD_INCIDENT_ACTIONS_ENABLED_NOTIFICATION, {
      ...author,
      guildName: getGuild(channel.guild_id)?.name,
      time: formatTime(content),
    }),

  [MessageType.GuildIncidentAlertModeDisabled]: ({ channel, author }) =>
    intl.formatToPlainString(t.GUILD_INCIDENT_ACTIONS_DISABLED_NOTIFICATION, {
      ...author,
      guildName: getGuild(channel.guild_id)?.name,
    }),
};

/** What a message that Discord wrote itself says. Null for one that nobody needs to hear about. */
export const getSystemText = (message: Message, channel: Channel): string | null => {
  const describe = DESCRIPTIONS[message.type];
  const author = { ...HOOKS, username: getName(message.author) };

  return describe ? describe({ message, channel, author }) : message.content;
};
