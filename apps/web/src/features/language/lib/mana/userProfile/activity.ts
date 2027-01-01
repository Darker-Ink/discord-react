import type { UserProfileI18n } from 'discord-mana';
import { intl, t } from '@discord/i18n';

/** What somebody is doing: the cards in a profile and the line in lists. */
export const createActivityText = () =>
  ({
    WISHLIST: intl.string(t.USER_PROFILE_WISHLIST),
    TAB_NEW_CONTENT: (tabName) => intl.formatToPlainString(t.USER_PROFILE_TAB_NEW_CONTENT_A11Y, { tabName }),
    ACTIVITY: intl.string(t.USER_PROFILE_ACTIVITY),
    RECENT_ACTIVITY: intl.string(t.USER_PROFILE_RECENT_ACTIVITY),
    NO_OWN_ACTIVITY_TITLE: intl.string(t.USER_PROFILE_ACTIVITY_CURRENT_USER_EMPTY_HEADING),
    NO_OWN_ACTIVITY_BODY: intl.string(t.USER_PROFILE_ACTIVITY_CURRENT_USER_EMPTY_BODY),
    CONNECT_ACCOUNTS: intl.string(t.USER_PROFILE_CONNECT_ACCOUNTS),
    ADD_GAME: intl.string(t.SETTINGS_GAMES_ADD_NEW_GAME),
    CURRENT_ACTIVITY: intl.string(t.USER_PROFILE_CURRENT_ACTIVITY),
    NO_ACTIVITY_TITLE: (name) => intl.formatToPlainString(t.USER_PROFILE_ACTIVITY_EMPTY_HEADING, { name }),
    NO_ACTIVITY_BODIES: [
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_1),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_2),
      (name) => intl.formatToPlainString(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_3, { name }),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_4),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_5),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_6),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_7),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_8),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_9),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_10),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_11),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_12),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_13),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_14),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_15),
      () => intl.string(t.USER_PROFILE_ACTIVITY_EMPTY_BODY_16),
    ],

    ACTIVITY_PLAYING: intl.string(t.USER_ACTIVITY_PLAYING),

    ACTIVITY_PLAYING_ON: (platform) =>
      intl.formatToPlainString(t.USER_ACTIVITY_HEADER_PLAYING_ON_PLATFORM, { platform }),

    ACTIVITY_STREAMING: intl.string(t.USER_ACTIVITY_STREAMING),
    ACTIVITY_STREAMING_ON: (name) => intl.formatToPlainString(t.UNFORMATTED_STREAMING, { name }),
    ACTIVITY_LISTENING: intl.string(t.USER_ACTIVITY_LISTENING_TO),
    ACTIVITY_LISTENING_TO: (name) => intl.formatToPlainString(t.UNFORMATTED_LISTENING_TO, { name }),
    ACTIVITY_WATCHING: intl.string(t.USER_ACTIVITY_WATCHING),
    ACTIVITY_WATCHING_NAME: (name) => intl.formatToPlainString(t.UNFORMATTED_WATCHING, { name }),
    ACTIVITY_COMPETING: intl.string(t.USER_ACTIVITY_COMPETING_IN),
    ACTIVITY_COMPETING_IN: (name) => intl.formatToPlainString(t.UNFORMATTED_COMPETING, { name }),

    ACTIVITY_PARTY_SIZE: (count, max) =>
      max === null
        ? intl.formatToPlainString(t.CONTENT_INVENTORY_GAME_STATE_SIZE_NO_MAX, { count })
        : intl.formatToPlainString(t.CONTENT_INVENTORY_GAME_STATE_SIZE, { count, max }),

    ACTIVITY_EPISODE: (seasonNum, episodeNum) =>
      intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_WATCH_SEASON_EPISODE, { seasonNum, episodeNum }),

    DURATION_HOURS: (hours) => intl.formatToPlainString(t.DURATION_HOURS, { hours }),
    DURATION_MINUTES: (minutes) => intl.formatToPlainString(t.DURATION_MINUTES, { minutes }),
    DURATION_SECONDS: (seconds) => intl.formatToPlainString(t.DURATION_SECONDS, { seconds }),
    PLAYBACK_PROGRESS: intl.string(t.USER_ACTIVITY_PROGRESS_BAR_A11Y_LABEL),

    PLAYBACK_PROGRESS_VALUE: (elapsed, duration) =>
      intl.formatToPlainString(t.USER_ACTIVITY_PROGRESS_BAR_A11Y_TEXT_VALUE, { elapsed, duration }),

    APP_ICON: intl.string(t.APPLICATION_ICON_NO_NAME_A11Y_LABEL),
    APP_ICON_FOR: (applicationName) => intl.formatToPlainString(t.APPLICATION_ICON_A11Y_LABEL, { applicationName }),
    WATCH: intl.string(t.WATCH),
    CONNECT_PLATFORM: (platform) => intl.formatToPlainString(t.USER_ACTIVITY_CONNECT_PLATFORM, { platform }),
    PLAY_ON_SPOTIFY: intl.string(t.ACTIVITY_FEED_NOW_PLAYING_ACTION_PLAY_ON_SPOTIFY),
    LISTEN_ALONG: intl.string(t.ACTIVITY_FEED_NOW_PLAYING_ACTION_LISTEN_ALONG),
    LISTEN_ALONG_WITH: (name) => intl.formatToPlainString(t.USER_ACTIVITY_LISTEN_ALONG_DESCRIPTION, { name }),
    VIEW_MORE_ACTIVITY: intl.string(t.VIEW_MORE),
    VIEW_ALL_ACTIVITY: intl.string(t.USER_ACTIVITY_VIEW_ALL_ACTIVITY),
    REPORT_ISSUE: intl.string(t.GAME_PROFILE_SOMETHING_WENT_WRONG),
    ACTIVITY_ACTION_MENU: intl.string(t.USER_PROFILE_ACTIVITY_ACTION_MENU_A11Y_LABEL),

    ACTIVITY_STATUS_PLAYING: (game) => intl.formatToPlainString(t.PLAYING_GAME, { game }),
    ACTIVITY_STATUS_LISTENING: (name) => intl.formatToPlainString(t.LISTENING_TO, { name }),
    ACTIVITY_STATUS_WATCHING: (name) => intl.formatToPlainString(t.WATCHING, { name }),
    ACTIVITY_STATUS_COMPETING: (name) => intl.formatToPlainString(t.COMPETING, { name }),
    ACTIVITY_STATUS_STREAMING: (name) => intl.formatToPlainString(t.STREAMING, { name }),
    ACTIVITY_STATUS_SHARING_SCREEN: intl.string(t.SHARING_SCREEN),
    ACTIVITY_STATUS_IN_VOICE: intl.string(t.ACTIVITY_STATUS_IN_VOICE),
    ACTIVITY_STATUS_IN_STAGE: intl.string(t.ACTIVITY_STATUS_IN_A_STAGE),
    ACTIVITY_STATUS_IN_CALL: intl.string(t.ACTIVITY_STATUS_IN_A_CALL),
  }) satisfies Partial<UserProfileI18n>;
