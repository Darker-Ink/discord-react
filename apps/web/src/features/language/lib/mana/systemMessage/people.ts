import type { SystemMessageI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** Friends, groups and calls. */
export const createPeopleText = () =>
  ({
    RECIPIENT_ADD: (values) => intl.format(t.SYSTEM_MESSAGE_RECIPIENT_ADD_HOOK, values),
    RECIPIENT_REMOVE: (values) => intl.format(t.SYSTEM_MESSAGE_RECIPIENT_REMOVE_HOOK, values),
    RECIPIENT_LEFT: (values) => intl.format(t.SYSTEM_MESSAGE_RECIPIENT_REMOVE_SELF_HOOK, values),

    GROUP_NAME_CHANGE: (values) => intl.format(t.SYSTEM_MESSAGE_CHANNEL_NAME_CHANGE_HOOK_EDITABLE, values),
    GROUP_NAME_REMOVE: (values) => intl.format(t.SYSTEM_MESSAGE_CHANNEL_NAME_REMOVED_HOOK_EDITABLE, values),
    GROUP_ICON_CHANGE: (values) => intl.format(t.SYSTEM_MESSAGE_CHANNEL_ICON_CHANGE_HOOK_EDITABLE, values),
    EDIT_GROUP: intl.string(t.EDIT_GDM),

    CALL_MISSED: (values) => intl.format(t.SYSTEM_MESSAGE_CALL_MISSED_HOOK, values),
    CALL_MISSED_WITH_DURATION: (values) => intl.format(t.SYSTEM_MESSAGE_CALL_MISSED_WITH_DURATION_HOOK, values),
    CALL_STARTED: (values) => intl.format(t.SYSTEM_MESSAGE_CALL_STARTED_HOOK, values),
    CALL_STARTED_WITH_DURATION: (values) => intl.format(t.SYSTEM_MESSAGE_CALL_STARTED_WITH_DURATION_HOOK, values),
    JOIN_CALL: intl.string(t.SYSTEM_MESSAGE_JOIN_CALL),

    FRIEND_REQUEST_ACCEPTED_BY_YOU: (values) =>
      intl.format(t.SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_ACCEPTER_HOOK, values),

    FRIEND_REQUEST_ACCEPTED_BY_THEM: (values) =>
      intl.format(t.SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_REQUESTER_HOOK, values),

    FRIEND_REQUEST_ACCEPTED_BY_YOU_WITH_NOTE: (values) =>
      intl.format(t.SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_ACCEPTER_HOOK_WITH_NOTE, values),

    FRIEND_REQUEST_ACCEPTED_BY_THEM_WITH_NOTE: (values) =>
      intl.format(t.SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_REQUESTER_HOOK_WITH_NOTE, values),

    PRIVATE_CHANNEL_INTEGRATION_ADDED: (values) => intl.format(t.PRIVATE_CHANNEL_INTEGRATION_ADDED, values),

    PRIVATE_CHANNEL_INTEGRATION_ADDED_DELETED: (values) =>
      intl.format(t.PRIVATE_CHANNEL_INTEGRATION_ADDED_DELETED_APPLICATION, values),

    PRIVATE_CHANNEL_INTEGRATION_REMOVED: (values) => intl.format(t.PRIVATE_CHANNEL_INTEGRATION_REMOVED, values),

    PRIVATE_CHANNEL_INTEGRATION_REMOVED_DELETED: (values) =>
      intl.format(t.PRIVATE_CHANNEL_INTEGRATION_REMOVED_DELETED_APPLICATION, values),
  }) satisfies Partial<SystemMessageI18n>;
