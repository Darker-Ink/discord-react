import type { SystemMessageI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** Pins, threads, stages, streams and other things that happen in a channel. */
export const createChannelText = () =>
  ({
    CHANNEL_NAME_CHANGE: (values) => intl.format(t.SYSTEM_MESSAGE_CHANNEL_NAME_CHANGE2, values),
    THREAD_NAME_CHANGE: (values) => intl.format(t.SYSTEM_MESSAGE_THREAD_NAME_CHANGE2, values),
    POST_TITLE_CHANGE: (values) => intl.format(t.SYSTEM_MESSAGE_FORUM_POST_TITLE_CHANGE2, values),
    CHANNEL_FOLLOW_ADD: (values) => intl.format(t.SYSTEM_MESSAGE_CHANNEL_FOLLOW_ADD_HOOK, values),
    CHANNEL_LINKED_TO_LOBBY: (values) => intl.format(t.SYSTEM_MESSAGE_CHANNEL_LINKED_TO_LOBBY_NEW, values),

    PINNED_MESSAGE_WITH_PINS: (values) => intl.format(t.SYSTEM_MESSAGE_PINNED_MESSAGE, values),
    PINNED_MESSAGE_WITH_LINK_AND_PINS: (values) => intl.format(t.SYSTEM_MESSAGE_PINNED_MESSAGE_WITH_MESSAGE, values),

    THREAD_MEMBER_ADD: (values) => intl.format(t.SYSTEM_MESSAGE_THREAD_MEMBER_ADD, values),
    THREAD_MEMBER_REMOVE: (values) => intl.format(t.SYSTEM_MESSAGE_THREAD_MEMBER_REMOVE, values),
    THREAD_CREATED: (values) => intl.format(t.SYSTEM_MESSAGE_THREAD_CREATED, values),
    THREAD_STARTER_MESSAGE_NOT_LOADED: intl.string(t.THREAD_STARTER_MESSAGE_NOT_LOADED),
    THREAD_STARTER_MESSAGE_DELETED: intl.string(t.REPLY_QUOTE_MESSAGE_DELETED),

    STAGE_START: (values) => intl.format(t.SYSTEM_MESSAGE_STAGE_START_HOOK, values),
    STAGE_END: (values) => intl.format(t.SYSTEM_MESSAGE_STAGE_END_HOOK, values),
    STAGE_SPEAKER: (values) => intl.format(t.SYSTEM_MESSAGE_STAGE_SPEAKER_HOOK, values),
    STAGE_RAISE_HAND: (values) => intl.format(t.SYSTEM_MESSAGE_STAGE_RAISE_HAND_HOOK, values),
    STAGE_TOPIC: (values) => intl.format(t.SYSTEM_MESSAGE_STAGE_TOPIC_HOOK, values),

    GUILD_STREAM_LIVE: (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_STREAM_ACTIVE, values),
    GUILD_STREAM_ENDED: (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_STREAM_ENDED, values),
    LIVE: intl.string(t.LIVE),

    VOICE_SESSION_STARTED: (values) => intl.format(t.VOICE_SESSION_STARTED_SYSTEM_MESSAGE, values),

    VOICE_SESSION_ENDED: ({ others, ...values }) =>
      intl.format(t.VOICE_SESSION_ENDED_SYSTEM_MESSAGE, {
        ...values,
        userCount: others.length + 1,
        username2: others[0]?.name,
        username2Hook: others[0]?.hook,
        username3: others[1]?.name,
        username3Hook: others[1]?.hook,
        otherCount: others.length - 1,
      }),

    POLL_RESULT: (values) => intl.format(t.POLL_RESULT_MESSAGE_HEADER, values),
    POLL_RESULT_NO_WINNER: intl.string(t.POLL_RESULT_NO_VOTERS),
    POLL_RESULT_WINNING_ANSWER: intl.string(t.POLL_RESULT_WINNING),
    POLL_RESULT_TIED: intl.string(t.POLL_RESULT_TIED),
    VIEW_POLL: intl.string(t.POLL_RESULT_VIEW_POLL),
  }) satisfies Partial<SystemMessageI18n>;
