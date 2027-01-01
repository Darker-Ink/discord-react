import {
  APIError,
  getBuiltInMessage,
  Permissions,
  type BuiltInName,
  type BuiltInValues,
  type Channel,
  type OutgoingMessage,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { openLeaveGroup } from '@/features/dms';
import { client } from '@/shared/lib/client';
import { sayAsClyde } from '@/shared/lib/clyde';
import { scheduleMessage } from './scheduleMessage';

interface ModerationText {
  permission: bigint;
  error: Parameters<typeof intl.string>[0];
  unable: Parameters<typeof intl.string>[0];
  describe: (user: string, values: BuiltInValues) => string;
}

const MODERATION: Partial<Record<BuiltInName, ModerationText>> = {
  kick: {
    permission: Permissions.KickMembers,
    error: t.COMMAND_KICK_ERROR,
    unable: t.COMMAND_KICK_UNABLE,
    describe: (user) => intl.formatToPlainString(t.COMMAND_KICK_CONFIRMATION, { user }),
  },

  ban: {
    permission: Permissions.BanMembers,
    error: t.COMMAND_BAN_ERROR,
    unable: t.COMMAND_BAN_UNABLE,
    describe: (user) => intl.formatToPlainString(t.COMMAND_BAN_CONFIRMATION, { user }),
  },

  timeout: {
    permission: Permissions.ModerateMembers,
    error: t.COMMAND_TIMEOUT_ERROR,
    unable: t.COMMAND_TIMEOUT_UNABLE,

    describe: (user, { duration }) => {
      return intl.formatToPlainString(t.COMMAND_TIMEOUT_CONFIRMATION, { user, duration: Number(duration) });
    },
  },
};

const getUserName = (userId: string) => client.stores.users.getState().users[userId]?.username ?? userId;

const moderate = async (channel: Channel, name: BuiltInName, values: BuiltInValues, text: ModerationText) => {
  const { id, guild_id: guildId = '' } = channel;
  const userId = String(values.user);

  if (!client.permissions.canManageUser(guildId, text.permission, userId)) {
    sayAsClyde(id, intl.string(text.unable));

    return;
  }

  try {
    await client.commands.runBuiltIn(id, name, values);
    sayAsClyde(id, text.describe(getUserName(userId), values));
  } catch {
    sayAsClyde(id, intl.string(text.error));
  }
};

const changeNickname = async ({ id }: Channel, values: BuiltInValues) => {
  const nick = String(values.new_nick ?? '');

  try {
    await client.commands.runBuiltIn(id, 'nick', values);

    sayAsClyde(
      id,
      nick ? intl.formatToMarkdownString(t.COMMAND_NICK_SUCCESS, { nick }) : intl.string(t.COMMAND_NICK_RESET),
    );
  } catch (error) {
    const isForbidden = error instanceof APIError && error.status === 403;

    sayAsClyde(
      id,
      isForbidden
        ? intl.formatToMarkdownString(t.COMMAND_NICK_FAILURE_PERMISSION, {})
        : intl.string(t.COMMAND_NICK_FAILURE),
    );
  }
};

/** Runs one of Discord's own commands. Gives the message to send for the ones that only make one. */
export const runBuiltIn = (channel: Channel, name: BuiltInName, values: BuiltInValues): OutgoingMessage | undefined => {
  const message = getBuiltInMessage(name, values);
  const moderation = MODERATION[name];

  if (message) {
    return message;
  }

  if (moderation) {
    void moderate(channel, name, values, moderation);
  } else if (name === 'nick') {
    void changeNickname(channel, values);
  } else if (name === 'leave') {
    openLeaveGroup(channel, { isSilent: values.silent === true });
  } else if (name === 'schedule') {
    scheduleMessage(channel, String(values.message));
  } else {
    client.commands.runBuiltIn(channel.id, name, values).catch(() => {
      // Nothing says so when a thread can't be made.
      if (name === 'msg') {
        sayAsClyde(channel.id, intl.string(t.COMMAND_MSG_ERROR));
      }
    });
  }

  return undefined;
};
