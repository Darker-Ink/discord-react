import type { UserProfileI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** Buttons and menus of a profile, and the custom status. */
export const createActionsText = () =>
  ({
    PROFILE_ACTIONS: intl.string(t.PROFILE_ACTIONS_MENU_LABEL),
    EDIT_PROFILE: intl.string(t.EDIT_PROFILE),
    MESSAGE: intl.string(t.SEND_DM),
    INVITE_TO_SERVER: intl.string(t.INVITE_TO_SERVER),
    COPY_USER_ID: intl.string(t.COPY_ID_USER),
    BLOCK: intl.string(t.BLOCK),
    IGNORE: intl.string(t.IGNORE),
    REPORT_USER_PROFILE: intl.string(t.REPORTS_USER_BUTTON_TITLE),

    FRIEND_ACTIONS: intl.string(t.FRIEND_ACTIONS_MENU_LABEL),
    FRIEND: intl.string(t.FRIEND),
    ADD_FRIEND: intl.string(t.ADD_FRIEND),
    REMOVE_FRIEND: intl.string(t.REMOVE_FRIEND),
    OUTGOING_FRIEND_REQUEST: intl.string(t.FRIENDS_REQUEST_STATUS_OUTGOING),
    INCOMING_FRIEND_REQUEST: intl.string(t.FRIENDS_REQUEST_STATUS_INCOMING),
    ACCEPT_FRIEND_REQUEST: intl.string(t.ACCEPT_FRIEND_REQUEST),

    ADD_APP: intl.string(t.APPLICATION_ADD_BUTTON),
    ADD_APP_ACTIONS: intl.string(t.APPLICATION_ADD_BUTTON_ACTIONS),
    COPY_ADD_APP_URL: intl.string(t.APPLICATION_ADD_BUTTON_ACTIONS_COPY),
    REPORT_APP: intl.string(t.REPORT_APP),

    CUSTOM_STATUS_LABEL: (name) => intl.formatToPlainString(t.CUSTOM_STATUS_USER_CUSTOM_STATUS_A11Y_LABEL, { name }),
    YOUR_CUSTOM_STATUS: intl.string(t.CUSTOM_STATUS_YOUR_CUSTOM_STATUS_A11Y_LABEL),
    EXPAND_CUSTOM_STATUS: intl.string(t.CUSTOM_STATUS_EXPAND_CUSTOM_STATUS_A11Y_LABEL),
    COLLAPSE_CUSTOM_STATUS: intl.string(t.CUSTOM_STATUS_COLLAPSE_CUSTOM_STATUS_A11Y_LABEL),
    EDIT: intl.string(t.EDIT),
    EDIT_CUSTOM_STATUS: intl.string(t.CUSTOM_STATUS_EDIT_CUSTOM_STATUS_A11Y_LABEL),
    CLEAR: intl.string(t.CLEAR),
    CLEAR_CUSTOM_STATUS: intl.string(t.CUSTOM_STATUS_CLEAR_CUSTOM_STATUS_A11Y_LABEL),
    SEND_REACTION: intl.string(t.USER_PROFILE_SEND_REACTION),
    REACT_TO_STATUS: intl.string(t.USER_PROFILE_REACT_TO_STATUS_A11Y_LABEL),
    REPLY: intl.string(t.USER_PROFILE_REPLY),
    REPLY_TO_STATUS: intl.string(t.USER_PROFILE_REPLY_TO_STATUS_A11Y_LABEL),
  }) satisfies Partial<UserProfileI18n>;
