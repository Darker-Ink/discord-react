import { intl, t } from '@discord-react/intl';
import { DEFAULT_MESSAGE_I18N, type MessageI18n } from 'discord-mana';
import { slot } from '@/features/language/lib/slot';

const getReactionLabel: MessageI18n['REACTION_LABEL'] = (emojiName, reactions, me, burst) => {
  const values = { emojiName, reactions };

  if (burst) {
    return me
      ? intl.formatToPlainString(t.SUPER_REACT_REMOVE_WITH_COUNT_A11Y_LABEL, values)
      : intl.formatToPlainString(t.SUPER_REACT_WITH_COUNT_A11Y_LABEL, values);
  }

  return me
    ? intl.formatToPlainString(t.REACT_REMOVE_WITH_COUNT_A11Y_LABEL, values)
    : intl.formatToPlainString(t.REACT_WITH_COUNT_A11Y_LABEL, values);
};

/** The count can be capped, like "50+" or "100k+". The message needs a number to pick the plural, so the cap goes in after. */
const getThreadMessageCount: MessageI18n['THREAD_MESSAGE_COUNT'] = (label) => {
  const count = parseInt(label.replace('k', '000'), 10);

  if (count === 0) {
    return intl.string(t.SEE_THREAD);
  }

  const text = intl.formatToPlainString(t.THREAD_MESSAGE_COUNT, { count });

  return label.endsWith('+') ? text.replace(intl.data.formatNumber(count), label) : text;
};

const getFileUploadHint: MessageI18n['FILE_UPLOAD_HINT'] = (minValues, maxValues, types, maxSize) => {
  if (types != null) {
    if (minValues <= 1) {
      return intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_SUBTITLE_WITH_TYPES, { maxValues, types, maxSize });
    }

    return minValues === maxValues
      ? intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_SUBTITLE_FIXED_COUNT_WITH_TYPES, { minValues, types, maxSize })
      : intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_SUBTITLE_WITH_MIN_AND_TYPES, {
          minValues,
          maxValues,
          types,
          maxSize,
        });
  }

  if (minValues <= 1) {
    return intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_SUBTITLE, { maxValues, maxSize });
  }

  return minValues === maxValues
    ? intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_SUBTITLE_FIXED_COUNT, { minValues, maxSize })
    : intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_SUBTITLE_WITH_MIN, { minValues, maxValues, maxSize });
};

export const createMessageText = (): MessageI18n => ({
  MESSAGE: intl.string(t.MESSAGE_A11Y_ROLE_DESCRIPTION),
  EDITED: intl.string(t.MESSAGE_EDITED),
  EDITED_AT: (timeFormatted) => intl.formatToPlainString(t.MESSAGE_EDITED_TIMESTAMP_A11Y_LABEL, { timeFormatted }),
  APP_TAG: intl.string(t.APP_TAG),
  APP_TAG_LABEL: intl.string(t.APP_TAG_ACCESSIBILITY_LABEL),
  VERIFIED_APP: intl.string(t.VERIFIED_BOT_TOOLTIP),
  OFFICIAL_TAG: intl.string(t.SYSTEM_DM_TAG_OFFICIAL),
  OFFICIAL_MESSAGE: intl.string(t.DISCORD_SYSTEM_MESSAGE_BOT_TAG_TOOLTIP_OFFICIAL),
  SERVER_TAG: intl.string(t.BOT_TAG_SERVER),
  SERVER_TAG_LABEL: intl.string(t.BOT_TAG_SERVER_ACCESSIBILITY_LABEL),
  ORIGINAL_POSTER_TAG: intl.string(t.BOT_TAG_FORUM_ORIGINAL_POSTER),
  ORIGINAL_POSTER: intl.string(t.BOT_TAG_FORUM_ORIGINAL_POSTER_TOOLTIP),
  STAFF_TAG: intl.string(t.STAFF_BADGE_TOOLTIP),
  NOT_STAFF_TAG: intl.string(t.NOT_STAFF_WARNING),
  STICKER_LABEL: (stickerName) => intl.formatToPlainString(t.STICKER_A11Y_LABEL, { stickerName }),
  SILENT_MESSAGE: intl.string(t.SUPPRESS_NOTIFICATIONS_TOOLTIP),
  REACTIONS: intl.string(t.REACTIONS),
  REACTION_LABEL: getReactionLabel,
  ADD_REACTION: intl.string(t.ADD_REACTION),
  OFFICIAL_MESSAGE_LABEL: intl.string(t.MESSAGE_A11Y_GUILD_OFFICIAL),
  OPEN_IMAGE_DIALOG: intl.string(t.OPEN_ORIGIANL_IMAGE_BUTTON_A11Y_DESCRIPTION),

  ONLY_YOU_CAN_SEE_THIS: (onDismiss) =>
    intl.format(t.ONLY_YOU_CAN_SEE_AND_DELETE_THESE, { count: 1, countMessages: 1, handleDelete: onDismiss }),

  SENDING_COMMAND: intl.string(t.APPLICATION_COMMAND_SENDING),
  APP_IS_THINKING: (applicationName) => intl.formatToPlainString(t.APPLICATION_COMMAND_WAITING, { applicationName }),
  APP_DID_NOT_RESPOND: intl.string(t.APPLICATION_COMMAND_TIMED_OUT),
  INTERACTION_FAILED: intl.string(t.APPLICATION_COMMAND_FAILED),
  INTERACTION_RATE_LIMITED: intl.string(t.INTERACTION_RATE_LIMITED),
  UPDATE_TO_VIEW: intl.string(t.UNKNOWN_MESSAGE_UPDATE_DISCORD),
  BLOCKED_MESSAGE: intl.string(t.REPLY_QUOTE_MESSAGE_BLOCKED),
  IGNORED_MESSAGE: intl.string(t.REPLY_QUOTE_MESSAGE_IGNORED),
  MESSAGE_PINNED: intl.string(t.MESSAGE_PINNED),
  FORWARDED: intl.string(t.MESSAGE_FORWARDED),

  FORWARDED_FROM: (origin, timestamp) =>
    intl.formatToPlainString(t.MESSAGE_FORWARD_FOOTER_WITH_ORIGIN_A11Y, { origin, timestamp }),

  REPLYING_TO: (author, repliedAuthor) =>
    intl.formatToPlainString(t.CHANNEL_MESSAGE_REPLY_A11Y_LABEL, { author, repliedAuthor }),

  JUMP_TO_REPLY: intl.string(t.JUMP_TO_REPLY),
  REPLY_NOT_LOADED: intl.string(t.REPLY_QUOTE_MESSAGE_NOT_LOADED),
  REPLY_DELETED: intl.string(t.REPLY_QUOTE_MESSAGE_DELETED),

  THREAD: intl.string(t.THREAD),
  OPEN_THREAD_BUTTON: intl.string(t.OPEN_THREAD_BUTTON),
  THREAD_MESSAGE_COUNT: getThreadMessageCount,
  THREAD_NO_MESSAGES: intl.string(t.NO_THREAD_MESSAGES),
  THREAD_NO_RECENT_MESSAGES: intl.string(t.NO_RECENT_THREAD_MESSAGES),
  TIME_AGO_MINUTES: (count) => intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_MINUTES, { count }),
  TIME_AGO_HOURS: (count) => intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_HOURS, { count }),
  TIME_AGO_DAYS: (count) => intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_DAYS, { count }),
  TIME_AGO_MONTHS: intl.string(t.THREAD_BROWSER_TIMESTAMP_MORE_THAN_MONTH),
  TIME_AGO_DATE: (date) => intl.data.formatDate(date, { format: 'long' }),

  USED_COMMAND: (user, command) =>
    intl.format(t.APPLICATION_COMMAND_USED_SHORT, { userHook: slot(user), commandHook: slot(command) }),

  CLICK_TO_SEE_STICKER: intl.string(t.REPLY_QUOTE_STICKER),
  CLICK_TO_SEE_COMMAND: intl.string(t.REPLY_QUOTE_COMMAND),
  CLICK_TO_SEE_VOICE_MESSAGE: intl.string(t.REPLY_QUOTE_VOICE_MESSAGE),
  CLICK_TO_SEE_MESSAGE: intl.string(t.REPLY_QUOTE_COMPONENTS_V2),
  CLICK_TO_SEE_ATTACHMENT: intl.string(t.REPLY_QUOTE_NO_TEXT_CONTENT),

  MAKE_A_SELECTION: intl.string(t.MESSAGE_SELECT_COMPONENT_DEFAULT_PLACEHOLDER),
  SELECT: intl.string(t.SELECT),
  CLEAR: intl.string(t.CLEAR),
  OPEN: intl.string(t.OPEN),
  CLOSE: intl.string(t.CLOSE),
  REMOVE: intl.string(t.REMOVE),
  NO_RESULTS: intl.string(t.NO_RESULTS_FOUND),
  CLEAR_SELECTION: intl.string(t.RADIO_GROUP_COMPONENT_CLEAR_SELECTION),
  FIELD_REQUIRED: intl.string(t.FORM_REQUIRED_ERROR),
  SELECT_AT_LEAST: (count) => intl.formatToPlainString(t.MESSAGE_SELECT_COMPONENT_SELECT_REQUIREMENT, { count }),
  SELECT_AT_MOST: (count) => intl.formatToPlainString(t.MESSAGE_SELECT_COMPONENT_MAX_SELECT_REQUIREMENT, { count }),
  TEXT_LENGTH_RANGE: (min, max) => intl.formatToPlainString(t.FORM_LENGTH_ERROR, { min, max }),
  ADDITIONAL_ACTIONS: intl.string(t.MESSAGE_OVERFLOW_MENU_COMPONENT_MENU_A11Y_LABEL),
  BUTTON_LINK_ACTIONS: intl.string(t.BUTTON_LINK_ACTIONS),
  COPY_LINK: intl.string(t.MESSAGE_BUTTON_COMPONENT_LINK_CONTEXT_MENU_COPY),
  PRODUCT_UNAVAILABLE: intl.string(t.INTERACTION_PREMIUM_BUTTON_UNAVAILABLE),
  PRODUCT_PRICE: (skuName, price) => intl.formatToPlainString(t.INTERACTION_PREMIUM_BUTTON_CTA, { skuName, price }),
  UNKNOWN: intl.string(t.ATTACHMENT_FILENAME_UNKNOWN),

  FILE_UPLOAD_MIN: (minValues) => intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_MIN_ERROR, { minValues }),
  FILE_UPLOAD_MAX: (maxValues) => intl.formatToPlainString(t.FILE_UPLOAD_COMPONENT_LIMIT_ERROR, { maxValues }),
  FILE_UPLOAD_DROP: (maxValues, onClick) => intl.format(t.FILE_UPLOAD_COMPONENT_TITLE, { maxValues, onClick }),
  FILE_UPLOAD_DROP_HERE: intl.string(t.FILE_UPLOAD_COMPONENT_DROPPING),
  FILE_UPLOAD_LIMIT_REACHED: intl.string(t.FILE_UPLOAD_COMPONENT_LIMIT_TITLE),
  FILE_UPLOAD_REMOVE_SOME: intl.string(t.FILE_UPLOAD_COMPONENT_LIMIT_SUBTITLE),
  FILE_UPLOAD_UNKNOWN_FILE: intl.string(t.FILE_UPLOAD_COMPONENT_UNKNOWN_FILE),
  FILE_UPLOAD_REMOVE: intl.string(t.REMOVE),
  FILE_UPLOAD_TOO_MANY: intl.string(t.ATTACHMENT_TOO_MANY_ERROR_TITLE),
  FILE_TYPE_IMAGE: intl.string(t.INTERACTION_FILE_TYPE_IMAGE),
  FILE_TYPE_VIDEO: intl.string(t.INTERACTION_FILE_TYPE_VIDEO),
  FILE_TYPE_AUDIO: intl.string(t.INTERACTION_FILE_TYPE_AUDIO),
  INVALID_FILE_TYPE: intl.string(t.UPLOAD_AREA_INVALID_FILE_TYPE_TITLE),
  FILE_MUST_BE: (types) => intl.formatToPlainString(t.INTERACTION_FILE_TYPE_ERROR_BODY, { types }),
  FILE_UPLOAD_HINT: getFileUploadHint,

  CANCEL: intl.string(t.CANCEL),
  SUBMIT: intl.string(t.SUBMIT),
  SOMETHING_WENT_WRONG: intl.string(t.INTERACTION_FORM_SUBMISSION_FAILED),

  MODAL_SUBMISSION_WARNING: (applicationName) =>
    intl.format(t.INTERACTION_FORM_SUBMISSION_APPLICATION, { applicationName }),

  CALENDAR_TODAY_AT: DEFAULT_MESSAGE_I18N.CALENDAR_TODAY_AT,
  CALENDAR_YESTERDAY_AT: DEFAULT_MESSAGE_I18N.CALENDAR_YESTERDAY_AT,
  CALENDAR_TOMORROW_AT: DEFAULT_MESSAGE_I18N.CALENDAR_TOMORROW_AT,

  MESSAGE_ACTIONS: intl.string(t.MESSAGE_UTILITIES_A11Y_LABEL),
  REPLY: intl.string(t.MESSAGE_ACTION_REPLY),
  EDIT: intl.string(t.EDIT),
  FORWARD: intl.string(t.MESSAGE_ACTION_FORWARD),
  CREATE_THREAD: intl.string(t.CREATE_THREAD),
  VIEW_THREAD: intl.string(t.VIEW_THREAD),
  DELETE: intl.string(t.DELETE),
  RETRY: intl.string(t.RETRY),
  MORE: intl.string(t.MORE),
  CLICK_TO_REACT: intl.string(t.MESSAGE_HOVER_BAR_REACTION_SUGGESTION_ADD),
  CLICK_TO_REMOVE: intl.string(t.MESSAGE_HOVER_BAR_REACTION_SUGGESTION_REMOVE),

  CLICK_TO_REACT_WITH: (emojiName) =>
    intl.formatToPlainString(t.MESSAGE_HOVER_BAR_REACTION_SUGGESTION_ADD_ALLY, { emojiName }),

  CLICK_TO_REMOVE_EMOJI: (emojiName) =>
    intl.formatToPlainString(t.MESSAGE_HOVER_BAR_REACTION_SUGGESTION_REMOVE_ALLY, { emojiName }),

  NEW_MESSAGES_DIVIDER: intl.string(t.NEW),
  CHANNEL_WELCOME: (channelName) => intl.formatToPlainString(t.BEGINNING_CHANNEL_WELCOME, { channelName }),

  CHANNEL_START: (channelName, topic) =>
    intl.format(t.BEGINNING_CHANNEL_DESCRIPTION, { channelName, topicHook: slot(topic) }),

  PRIVATE_CHANNEL_START: (channelName, topic) =>
    intl.format(t.BEGINNING_ROLE_REQUIRED_CHANNEL_DESCRIPTION, { channelName, topicHook: slot(topic) }),

  EDIT_CHANNEL: intl.string(t.EDIT_CHANNEL),
  ADD_MEMBERS_OR_ROLES: intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TITLE),
  THREAD_STARTED_BY: (username) => intl.format(t.THREAD_STARTED_BY, { usernameHook: slot(username) }),
  PRIVATE_THREAD_HINT: intl.string(t.EMPTY_MESSAGE_PRIVATE_THREAD_INSTRUCTIONS),

  NEW_MESSAGES_SINCE: (count, timestamp) => intl.formatToPlainString(t.NEW_MESSAGES, { count, timestamp }),

  NEW_MESSAGES_SINCE_ON: (count, timestamp) => intl.formatToPlainString(t.NEW_MESSAGES_WITH_DATE, { count, timestamp }),

  NEW_MESSAGES_ESTIMATED_SINCE: (count, timestamp) =>
    intl.formatToPlainString(t.NEW_MESSAGES_ESTIMATED, { count, timestamp }),

  NEW_MESSAGES_ESTIMATED_SINCE_ON: (count, timestamp) =>
    intl.formatToPlainString(t.NEW_MESSAGES_ESTIMATED_WITH_DATE, { count, timestamp }),

  JUMP_TO_LAST_UNREAD_MESSAGE: intl.string(t.JUMP_TO_LAST_UNREAD_MESSAGE),
  MARK_AS_READ: intl.string(t.MARK_AS_READ),
  VIEWING_OLDER_MESSAGES: intl.string(t.YOURE_VIEWING_OLDER_MESSAGES),
  VIEWING_REPLY: intl.string(t.JUMP_BAR_VIEWING_REPLY),
  JUMP_TO_PRESENT: intl.string(t.JUMP_TO_PRESENT),
  JUMP_TO_ORIGINAL_MESSAGE: intl.string(t.JUMP_TO_ORIGINAL_MESSAGE),
  MESSAGES_FAILED_TO_LOAD: intl.string(t.MESSAGES_FAILED_TO_LOAD),
  TRY_AGAIN: intl.string(t.MESSAGES_FAILED_TO_LOAD_TRY_AGAIN),
});
