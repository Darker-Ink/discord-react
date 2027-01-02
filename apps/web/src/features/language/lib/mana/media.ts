import { intl, t } from '@discord/i18n';
import { DEFAULT_MEDIA_I18N, type MediaI18n } from 'discord-mana';

export const createMediaText = (): MediaI18n => ({
  IMAGE: intl.string(t.IMAGE),
  VIDEO: intl.string(t.VIDEO),
  IMAGE_FAILED_TO_LOAD: intl.string(t.IMAGE_ERROR),
  IMAGE_NOT_FOUND: intl.string(t.ERRORS_IMAGE_NOT_FOUND),
  IMAGE_DESCRIPTION_ALT_TEXT: intl.string(t.MEDIA_MOSAIC_ALT_TEXT_POPOUT_TITLE),
  ALT: intl.string(t.MEDIA_MOSAIC_ALT_TEXT_CTA),
  SPOILER: intl.string(t.SPOILER),
  MAY_CONTAIN_SENSITIVE_CONTENT: intl.string(t.EXPLICIT_CONTENT_WARNING),
  REVEAL_SENSITIVE_CONTENT: intl.string(t.EXPLICIT_CONTENT_BUTTON_TOOLTIP),
  CONTENT_WARNING_SENSITIVE: intl.string(t.EXPLICIT_CONTENT_WARNING_TOOLTIP),

  DOWNLOAD: intl.string(t.DOWNLOAD),
  MODIFY_ATTACHMENT: intl.string(t.ATTACHMENT_UTILITIES_MODIFY),
  DELETE: intl.string(t.REMOVE_ATTACHMENT_TOOLTIP_TEXT),
  REMOVE_MESSAGE_ATTACHMENT: intl.string(t.REMOVE_MESSAGE_ATTACHMENT),
  ATTACHMENT_FILE_TYPE: (fileType) => intl.formatToPlainString(t.IMG_ALT_ATTACHMENT_FILE_TYPE, { fileType }),
  UNKNOWN: intl.string(t.ATTACHMENT_FILENAME_UNKNOWN),

  PLAY: intl.string(t.PLAY),
  PAUSE: intl.string(t.PAUSE),
  PLAY_AGAIN: intl.string(t.PLAY_AGAIN),
  FULL_SCREEN: intl.string(t.TITLE_BAR_FULLSCREEN_WINDOW),
  ENTER_FULL_SCREEN: intl.string(t.FULL_SCREEN),
  EXIT_FULL_SCREEN: intl.string(t.EXIT_FULL_SCREEN),
  CONTROL_VOLUME: intl.string(t.CONTROL_VOLUME),
  VOICE_MESSAGE: intl.string(t.VOICE_MESSAGES_A11Y_LABEL),
  PLAY_VOICE_MESSAGE: intl.string(t.PLAY_VOICE_MESSAGE_A11Y_LABEL),
  PAUSE_VOICE_MESSAGE: intl.string(t.PAUSE_VOICE_MESSAGE_A11Y_LABEL),
  
PLAYBACK_RATE: (playbackRate: number) =>
    intl.formatToPlainString(t.VOICE_MESSAGES_PLAYBACK_RATE_LABEL, { playbackRate }),

  PREVIOUS: intl.string(t.PAGINATION_PREVIOUS),
  NEXT: intl.string(t.PAGINATION_NEXT),
  CLOSE: intl.string(t.CLOSE),
  ZOOM_IN: intl.string(t.MEDIA_VIEWER_CTA_ZOOM_IN),
  ZOOM_OUT: intl.string(t.MEDIA_VIEWER_CTA_ZOOM_OUT),
  FORWARD: intl.string(t.MESSAGE_ACTION_FORWARD),
  SAVE_IMAGE: intl.string(t.SAVE_IMAGE),
  SAVE_VIDEO: intl.string(t.SAVE_VIDEO),
  OPEN_IN_BROWSER: intl.string(t.OPEN_IN_BROWSER),
  MORE: intl.string(t.MORE),
  COPY_IMAGE: intl.string(t.COPY_IMAGE_MENU_ITEM),
  COPY_MEDIA_LINK: intl.string(t.COPY_MEDIA_LINK),
  VIEW_DETAILS: intl.string(t.MEDIA_VIEWER_VIEW_DETAILS),
  FILENAME: intl.string(t.UPLOAD_AREA_FILENAME),
  SIZE: intl.string(t.MEDIA_VIEWER_DETAILS_SIZE),
  DESCRIPTION_ALT_TEXT: intl.string(t.ATTACHMENT_MODAL_IMAGE_DESCRIPTION_LABEL),
  MEDIA_DETAILS_SIZE: DEFAULT_MEDIA_I18N.MEDIA_DETAILS_SIZE,
  FILE_SIZE_MB: (size) => intl.formatToPlainString(t.FILE_SIZE_MB, { size }),
  FILE_SIZE_GB: (size) => intl.formatToPlainString(t.FILE_SIZE_GB, { size }),
  COPY_ATTACHMENT_ID: intl.string(t.COPY_ID_ATTACHMENT),
  COPIED_TO_CLIPBOARD: intl.string(t.COPIED_TEXT),
  LINK_COPIED: intl.string(t.COPIED_LINK),
  UNABLE_TO_COPY_LINK: intl.string(t.ERROR_COPYING_LINK),
  IMAGE_COPIED: intl.string(t.COPIED_IMAGE),
  UNABLE_TO_COPY_IMAGE: intl.string(t.ERROR_COPYING_IMAGE),
  MEDIA_VIEWER_MODAL: intl.string(t.MEDIA_VIEWER_MODAL_ALT_TEXT),

  MEDIA_VIEWER_ITEM: (pageNumber, totalPages) =>
    intl.formatToPlainString(t.PAGINATION_ITEM_LABEL, { pageNumber, totalPages }),

  MEDIA_VIEWER_ITEM_CURRENT: (pageNumber, totalPages) =>
    intl.formatToPlainString(t.PAGINATION_CURRENT_ITEM_LABEL, { pageNumber, totalPages }),
});
