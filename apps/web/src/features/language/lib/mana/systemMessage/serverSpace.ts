import type { SystemMessageI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** The leaderboard, music and whiteboard of a server. */
export const createServerSpaceText = () =>
  ({
    UNKNOWN_USER: intl.string(t.UNKNOWN_USER_MENTION_PLACEHOLDER),
    LEADERBOARD_GAME_TIME: (values) => intl.formatToPlainString(t.LEADERBOARD_WIDGET_DURATION, values),
    LEADERBOARD_GAME_TIME_MINUTES: (values) => intl.formatToPlainString(t.LEADERBOARD_WIDGET_DURATION_MINUTES, values),
    
// Lithuanian has the name as a link by mistake, so it has to fit that too.
    LEADERBOARD_ENDED_HOURS: ({ usernameHook, ...values }) =>
      intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_ENDED_GAME_TIME, { ...values, usernameHook: usernameHook as never }),
    
LEADERBOARD_ENDED_DAYS: (values) => intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_ENDED_GAME_DAYS, values),
    LEADERBOARD_ENDED_GAMES: (values) => intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_ENDED_UNIQUE_GAMES, values),
    LEADERBOARD_STARTED_HOURS: (values) => intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_STARTED_GAME_TIME, values),
    LEADERBOARD_STARTED_DAYS: (values) => intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_STARTED_GAME_DAYS, values),
    LEADERBOARD_STARTED_GAMES: (values) => intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_STARTED_UNIQUE_GAMES, values),
    
LEADERBOARD_LEADER_CHANGED_HOURS: (values) =>
      intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_NEW_LEADER_GAME_TIME, values),
    
LEADERBOARD_LEADER_CHANGED_DAYS: (values) => intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_NEW_LEADER_GAME_DAYS, values),
    
LEADERBOARD_LEADER_CHANGED_GAMES: (values) =>
      intl.format(t.LEADERBOARD_SYSTEM_MESSAGE_NEW_LEADER_UNIQUE_GAMES, values),
    
SEE_THE_LEADERBOARD: intl.string(t.LEADERBOARD_SYSTEM_MESSAGE_CTA),

    MUSIC_TOP_SONG: (values) => intl.formatToPlainString(t.GUILD_SPACE_MESSAGE_MUSIC_TOP_SONG, values),
    MUSIC_NEW_TOP_SONG: intl.string(t.GUILD_SPACE_MESSAGE_MUSIC_TOP_SONG_GENERIC),
    MUSIC_TOP_ARTIST: (values) => intl.formatToPlainString(t.GUILD_SPACE_MESSAGE_MUSIC_TOP_ARTIST, values),
    MUSIC_NEW_TOP_ARTIST: intl.string(t.GUILD_SPACE_MESSAGE_MUSIC_TOP_ARTIST_GENERIC),
    MUSIC_TOP_LISTENER: (values) => intl.format(t.GUILD_SPACE_MESSAGE_MUSIC_TOP_LISTENER, values),
    MUSIC_NEW_TOP_LISTENER: intl.string(t.GUILD_SPACE_MESSAGE_MUSIC_TOP_LISTENER_GENERIC),

    WHITEBOARD_ACTIVE: intl.string(t.GUILD_SPACE_MESSAGE_WHITEBOARD_BUSY_GENERIC),
    WHITEBOARD_USERS: (values) => intl.format(t.GUILD_SPACE_MESSAGE_WHITEBOARD_BUSY, values),
    CHECK_IT_OUT: intl.string(t.CHECK_IT_OUT),
  }) satisfies Partial<SystemMessageI18n>;
