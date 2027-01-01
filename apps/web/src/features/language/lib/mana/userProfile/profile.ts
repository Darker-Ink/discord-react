import type { UserProfileI18n } from 'discord-mana';
import { intl, t } from '@discord/i18n';

/** The profile itself: who it is, what they share with the user, and its buttons. */
export const createProfileText = () =>
  ({
    PROFILE_LABEL: (name) => intl.formatToPlainString(t.USER_PROFILE_MODAL_ARIA_LABEL, { name }),
    PROFILE_LOADING: intl.string(t.USER_PROFILE_LOADING),
    OWN_PROFILE_LABEL: intl.string(t.USER_PROFILE_YOUR_FULL_PROFILE_A11Y_LABEL),

    OWN_SERVER_PROFILE_LABEL: (guildName) => {
      return intl.formatToPlainString(t.USER_PROFILE_YOUR_FULL_PER_SERVER_PROFILE_A11Y_LABEL, { guildName });
    },

    VIEW_FULL_PROFILE: intl.string(t.VIEW_FULL_PROFILE),
    VIEW_MAIN_PROFILE: intl.string(t.VIEW_MAIN_PROFILE),
    VIEW_SERVER_PROFILE: intl.string(t.VIEW_SERVER_PROFILE),
    AKA: (displayName) => intl.formatToPlainString(t.AKA_DISPLAY_NAME, { displayName }),
    EDIT_SERVER_PROFILE: intl.string(t.CHANGE_IDENTITY),
    EDIT_SERVER_PROFILE_HELP: intl.string(t.CHANGE_IDENTITY_SERVER_PROFILE_MENU_HELP),
    EDIT_MAIN_PROFILE: intl.string(t.EDIT_MAIN_PROFILE),
    EDIT_MAIN_PROFILE_HELP: intl.string(t.USER_PROFILE_MENU_HELP),
    OPEN_MOD_VIEW: intl.string(t.GUILD_MEMBER_MOD_VIEW_TITLE),
    DISCORD: intl.string(t.DISCORD_NAME),
    VIEW_PROFILE_PICTURE: intl.string(t.VIEW_PROFILE_PICTURE),
    UNABLE_TO_LOAD_PROFILE: intl.string(t.USER_PROFILE_UNABLE_TO_LOAD_ERROR),
    CLOSE: intl.string(t.CLOSE),
    RETRY: intl.string(t.RETRY),
    SHOW_STYLES: intl.string(t.USER_PROFILE_EDITING_PANEL_SHOW_STYLES_TOOLTIP),
    ADD_CONNECTION: intl.string(t.CONNECTIONS_ADD_CONNECTIONS),
    MORE: intl.string(t.MORE),

    PRONOUNS: intl.string(t.USER_PROFILE_PRONOUNS),
    PRONOUNS_LABEL: (pronouns) => intl.formatToPlainString(t.PRONOUNS_A11Y_LABEL, { pronouns }),
    SERVER_TAG_LABEL: (tag) => intl.formatToPlainString(t.GUILD_SETTINGS_TAG_PREVIEW_A11Y, { tag }),
    USER_BADGES: intl.string(t.PROFILE_USER_BADGES),
    BADGES: intl.string(t.BADGES),
    CUSTOMIZE_BADGES: intl.string(t.BADGE_CUSTOMIZATION_POPOUT_TITLE),
    BADGE_OVERFLOW: (count) => intl.formatToPlainString(t.PROFILE_USER_BADGES_OVERFLOW_COUNT, { count }),

    BADGE_OVERFLOW_LABEL: (count) =>
      intl.formatToPlainString(t.BADGE_MANAGEMENT_BADGE_OVERFLOW_A11Y_LABEL, { overflow_count: count }),

    BIO: intl.string(t.USER_PROFILE_BIO),
    VIEW_FULL_BIO: intl.string(t.USER_PROFILE_VIEW_FULL_BIO),
    MEMBER_SINCE: intl.string(t.USER_PROFILE_MEMBER_SINCE),
    CREATED_ON: intl.string(t.BOT_PROFILE_CREATED_ON),

    DATE_FORMAT: (date) => intl.data.formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' }),

    MUTUAL_SERVERS: intl.string(t.USER_PROFILE_MUTUAL_GUILDS_PLACEHOLDER),
    NO_MUTUAL_SERVERS: intl.string(t.USER_PROFILE_NO_MUTUAL_SERVERS),
    MUTUAL_SERVERS_COUNT: (count) => intl.formatToPlainString(t.USER_PROFILE_MUTUAL_GUILDS, { count }),
    NO_MUTUAL_SERVERS_TITLE: intl.string(t.USER_PROFILE_MUTUAL_GUILDS_EMPTY_HEADING),
    NO_MUTUAL_SERVERS_BODIES: [
      intl.string(t.USER_PROFILE_MUTUAL_GUILDS_EMPTY_BODY_1),
      intl.string(t.USER_PROFILE_MUTUAL_GUILDS_EMPTY_BODY_2),
      intl.string(t.USER_PROFILE_MUTUAL_GUILDS_EMPTY_BODY_3),
      intl.string(t.USER_PROFILE_MUTUAL_GUILDS_EMPTY_BODY_4),
      intl.string(t.USER_PROFILE_MUTUAL_GUILDS_EMPTY_BODY_5),
    ],

    MUTUAL_SERVER_LABEL: (guildName) =>
      intl.formatToPlainString(t.USER_PROFILE_MUTUAL_GUILD_GO_TO_SERVER_A11Y_LABEL, { guildName }),

    MUTUAL_FRIENDS: intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_PLACEHOLDER),
    NO_MUTUAL_FRIENDS: intl.string(t.USER_PROFILE_NO_MUTUAL_FRIENDS),
    MUTUAL_FRIENDS_COUNT: (count) => intl.formatToPlainString(t.USER_PROFILE_MUTUAL_FRIENDS, { count }),
    NO_MUTUAL_FRIENDS_TITLE: intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_EMPTY_HEADING),
    NO_MUTUAL_FRIENDS_BODIES: [
      intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_EMPTY_BODY_1),
      intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_EMPTY_BODY_2),
      intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_EMPTY_BODY_3),
      intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_EMPTY_BODY_4),
      intl.string(t.USER_PROFILE_MUTUAL_FRIENDS_EMPTY_BODY_5),
    ],

    MUTUAL_FRIEND_LABEL: (name, presence) =>
      presence === null
        ? intl.formatToPlainString(t.USER_PROFILE_MUTUAL_FRIEND_VIEW_PROFILE_A11Y_LABEL, { name })
        : intl.formatToPlainString(t.USER_PROFILE_MUTUAL_FRIEND_VIEW_PROFILE_WITH_PRESENCE_A11Y_LABEL, {
            name,
            presence,
          }),

    NOTE: intl.string(t.NOTE_PRIVATE),
    NOTE_LABEL: intl.string(t.NOTE),
    NOTE_PLACEHOLDER: intl.string(t.NOTE_PLACEHOLDER),
    ADD_NOTE: intl.string(t.ADD_NOTE_PRIVATE),
    EDIT_NOTE: intl.string(t.EDIT_NOTE_PRIVATE),

    ROLES: intl.string(t.ROLES),
    ROLES_LABEL: (numRoles) => intl.formatToPlainString(t.ROLES_LIST, { numRoles }),
    COLLAPSE_ROLES: intl.string(t.COLLAPSE_ROLES),
    REMOVE_ROLE: intl.string(t.SETTINGS_PERMISSIONS_REMOVE_ROLE),
    REMOVE_ROLE_LABEL: (roleName) => intl.formatToPlainString(t.GUILD_SETTINGS_MEMBERS_REMOVE_ROLE, { roleName }),
    VIEW_ALL_ROLES: intl.string(t.VIEW_ALL_ROLES),
    VIEW_MORE: (numberOfItems) => intl.formatToPlainString(t.WIDGETS_VIEW_MORE, { numberOfItems }),

    CONNECTIONS: intl.string(t.CONNECTIONS),
    PLATFORM_LOGO: (name) => intl.formatToPlainString(t.IMG_ALT_LOGO, { name }),
    OPEN_IN_BROWSER: intl.string(t.OPEN_IN_BROWSER),
  }) satisfies Partial<UserProfileI18n>;
