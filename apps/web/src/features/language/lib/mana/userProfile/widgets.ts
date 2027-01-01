import type { UserProfileI18n } from 'discord-mana';
import { intl, t } from '@discord/i18n';

/** The widgets on the board of a profile. */
export const createWidgetsText = () =>
  ({
    BOARD: intl.string(t.USER_PROFILE_WIDGETS),
    WIDGETS: intl.string(t.WIDGETS_PREVIEW_HEADING),
    WIDGET_ACTIONS: intl.string(t.WIDGETS_ACTIONS_MENU_LABEL),
    REPORT_WIDGET: intl.string(t.WIDGETS_REPORT_WIDGET),
    VIEW_MORE_WIDGETS: intl.string(t.VIEW_MORE),

    FAVORITE_GAME: intl.string(t.WIDGETS_FAVORITE_GAME_TITLE_CASE),
    GAMES_IN_ROTATION: intl.string(t.WIDGETS_GAMES_IN_ROTATION_TITLE_CASE),
    WANT_TO_PLAY: intl.string(t.WIDGETS_WANT_TO_PLAY_TITLE_CASE),
    GAMES_I_LIKE: intl.string(t.WIDGETS_PLAYED_GAMES_TITLE_CASE),
    CLIPS_GALLERY: intl.string(t.WIDGETS_CLIPS_GALLERY),
    GAME_COLLECTION: intl.string(t.GAME_WIDGET_BREADCRUMB),

    SHOW_MORE: intl.string(t.EXPANDABLE_TEXT_SHOW_MORE),
    SHOW_LESS: intl.string(t.EXPANDABLE_TEXT_SHOW_LESS),
    UNKNOWN_GAME: intl.string(t.WIDGETS_UNKNOWN_GAME),
    VIEW_GAME_PROFILE_LABEL: (gameName) => intl.formatToPlainString(t.VIEW_GAME_PROFILE_A11Y_LABEL, { gameName }),
    GAME_COMMENT_LABEL: (name) => intl.formatToPlainString(t.WIDGETS_COMMENT_A11Y_LABEL, { name }),
    ADD_ONE_GAME: intl.string(t.WIDGET_SINGLE_GAME_EMPTY_STATE_DESCRIPTION),
    ADD_UP_TO_GAMES: (maxGames) => intl.formatToPlainString(t.WIDGET_EMPTY_STATE_DESCRIPTION, { maxGames }),

    REMOVE_GAME_TAG: intl.string(t.WIDGET_REMOVE_TAG),
    REMOVE_GAME_TAG_LABEL: (tag) => intl.formatToPlainString(t.WIDGET_REMOVE_TAG_LABEL, { tag }),
    GAME_TAGS: intl.string(t.WIDGETS_GAME_TAGS_ARIA_LABEL),
    VIEW_ALL_GAME_TAGS: intl.string(t.VIEW_ALL_GAME_TAGS),
    COLLAPSE_GAME_TAGS: intl.string(t.COLLAPSE_GAME_TAGS),
    MORE_GAME_TAGS: (count) => intl.formatToPlainString(t.COUNT_REMAINING, { count }),
    GAME_TAG_NAMES: {
      better_than_you: intl.string(t.WIDGETS_TAG_BETTER_THAN_YOU),
      casual: intl.string(t.WIDGETS_TAG_CASUAL),
      intermediate: intl.string(t.WIDGETS_TAG_INTERMEDIATE),
      expert: intl.string(t.WIDGETS_TAG_EXPERT),
      obsessed: intl.string(t.WIDGETS_TAG_OBSESSED),
      love_it: intl.string(t.WIDGETS_TAG_LOVE_IT),
      kind_of_love_it: intl.string(t.WIDGETS_TAG_KIND_OF_LOVE_IT),
      kind_of_hate_it: intl.string(t.WIDGETS_TAG_KIND_OF_HATE_IT),
      rage_quitting: intl.string(t.WIDGETS_TAG_RAGE_QUITTING),
      open_to_play: intl.string(t.WIDGETS_TAG_OPEN_TO_PLAY),
      looking_for_group: intl.string(t.WIDGETS_TAG_LFG),
      looking_for_tips: intl.string(t.WIDGETS_TAG_LOOKING_FOR_TIPS),
      open_to_teach: intl.string(t.WIDGETS_TAG_OPEN_TO_TEACH),
      looking_to_discuss: intl.string(t.WIDGETS_TAG_LOOKING_TO_DISCUSS),
    },

    GAME_STATS_SYNCING: intl.string(t.APPLICATION_WIDGETS_STILL_SYNCING),
    VIEW_ALL_STATS: intl.string(t.APPLICATION_WIDGET_VIEW_ALL_STATS),
  }) satisfies Partial<UserProfileI18n>;
