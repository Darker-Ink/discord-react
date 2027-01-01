import type { BuiltInName } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DELETE_MESSAGE_OPTIONS, getTimeoutDurations } from '@/features/moderation';

type Message = Parameters<typeof intl.string>[0];

interface OptionText {
  description: Message;
  getChoices?: () => { label: string; value: number }[];
}

interface CommandText {
  description: Message;

  /** By the name of the option. */
  options: Record<string, OptionText>;
}

const getDeleteChoices = () => {
  return DELETE_MESSAGE_OPTIONS.map(({ label, value }) => ({ label: intl.string(label), value }));
};

/** What Discord's own commands are described with. */
export const BUILT_IN_TEXTS: Record<BuiltInName, CommandText> = {
  gif: {
    description: t.COMMAND_GIPHY_DESCRIPTION,
    options: { query: { description: t.COMMAND_GIPHY_QUERY_DESCRIPTION } },
  },

  sticker: {
    description: t.COMMAND_STICKER_DESCRIPTION,
    options: { query: { description: t.COMMAND_STICKER_QUERY_DESCRIPTION } },
  },

  leave: { description: t.LEAVE_GROUP_DM, options: { silent: { description: t.LEAVE_GROUP_DM_SILENTLY } } },

  schedule: {
    description: t.SCHEDULED_MESSAGES_COMMAND_DESCRIPTION,
    options: { message: { description: t.SCHEDULED_MESSAGES_COMMAND_MESSAGE_DESCRIPTION } },
  },

  shrug: {
    description: t.COMMAND_SHRUG_DESCRIPTION,
    options: { message: { description: t.COMMAND_SHRUG_MESSAGE_DESCRIPTION } },
  },

  tableflip: {
    description: t.COMMAND_TABLEFLIP_DESCRIPTION,
    options: { message: { description: t.COMMAND_TABLEFLIP_MESSAGE_DESCRIPTION } },
  },

  unflip: {
    description: t.COMMAND_TABLEUNFLIP_DESCRIPTION,
    options: { message: { description: t.COMMAND_TABLEUNFLIP_MESSAGE_DESCRIPTION } },
  },

  tts: {
    description: t.COMMAND_TTS_DESCRIPTION,
    options: { message: { description: t.COMMAND_TTS_MESSAGE_DESCRIPTION } },
  },

  me: {
    description: t.COMMAND_ME_DESCRIPTION,
    options: { message: { description: t.COMMAND_ME_MESSAGE_DESCRIPTION } },
  },

  spoiler: {
    description: t.COMMAND_SPOILER_DESCRIPTION,
    options: { message: { description: t.COMMAND_SPOILER_MESSAGE_DESCRIPTION } },
  },

  nick: {
    description: t.COMMAND_NICK_DESCRIPTION,
    options: { new_nick: { description: t.COMMAND_NICK_NEWNICK_DESCRIPTION } },
  },

  thread: {
    description: t.COMMAND_THREAD_DESCRIPTION,

    options: {
      name: { description: t.COMMAND_THREAD_NAME_DESCRIPTION },
      message: { description: t.COMMAND_THREAD_MESSAGE_DESCRIPTION },
    },
  },

  kick: {
    description: t.COMMAND_KICK_DESCRIPTION,

    options: {
      user: { description: t.COMMAND_KICK_USER_DESCRIPTION },
      reason: { description: t.COMMAND_KICK_REASON_DESCRIPTION },
    },
  },

  ban: {
    description: t.COMMAND_BAN_DESCRIPTION,

    options: {
      user: { description: t.COMMAND_BAN_USER_DESCRIPTION },
      delete_messages: { description: t.COMMAND_BAN_DELETE_MESSAGES_DESCRIPTION, getChoices: getDeleteChoices },
      reason: { description: t.COMMAND_BAN_REASON_DESCRIPTION },
    },
  },

  timeout: {
    description: t.COMMAND_TIMEOUT_DESCRIPTION,

    options: {
      user: { description: t.COMMAND_TIMEOUT_USER_DESCRIPTION },
      duration: { description: t.COMMAND_TIMEOUT_DURATION_DESCRIPTION, getChoices: getTimeoutDurations },
      reason: { description: t.COMMAND_TIMEOUT_REASON_DESCRIPTION },
    },
  },

  msg: {
    description: t.COMMAND_MSG_DESCRIPTION,

    options: {
      user: { description: t.COMMAND_MSG_USER_DESCRIPTION },
      message: { description: t.COMMAND_MSG_MESSAGE_DESCRIPTION },
    },
  },
};
