import { intl, t } from '@discord/i18n';
import { MEGABYTE, MAX_ATTACHMENTS, MAX_ATTACHMENTS_SIZE, ErrorCode } from '@discord/core';
import { formatFileSize } from 'discord-mana';

export interface UploadErrorProps {
  /** The API's error code. */
  code: number;

  /** The largest file they can send here, in bytes. */
  maxFileSize: number;
}

/** "10 MB" and not "10.00 MB". */
export const formatUploadLimit = (bytes: number) => formatFileSize(bytes).replace('.00', '');

/** What went wrong with an upload, for the modal about it. */
export const describeUploadError = ({ code, maxFileSize }: UploadErrorProps) => {
  const failed = intl.string(t.UPLOAD_AREA_UPLOAD_FAILED_TITLE);

  switch (code) {
    case ErrorCode.FileTooLarge:
      return {
        title: intl.string(t.UPLOAD_AREA_TOO_LARGE_TITLE),
        subtitle: intl.formatToPlainString(t.UPLOAD_AREA_TOO_LARGE_HELP, { maxSize: formatUploadLimit(maxFileSize) }),
      };

    case ErrorCode.TooManyAttachments:
      return {
        title: intl.string(t.ATTACHMENT_TOO_MANY_ERROR_TITLE),
        subtitle: intl.formatToPlainString(t.ATTACHMENT_TOO_MANY_ERROR_MESSAGE, { limit: MAX_ATTACHMENTS }),
      };

    case ErrorCode.EmptyFile:
      return { title: failed, subtitle: intl.string(t.UPLOAD_AREA_INVALID_FILE_TYPE_EMPTY) };

    case ErrorCode.TotalUploadSizeTooLarge:
      return {
        title: failed,

        subtitle: intl.formatToPlainString(t.ATTACHMENT_UPLOAD_ABORT_TOTAL_SIZE_BODY, {
          maxSizeMb: MAX_ATTACHMENTS_SIZE / MEGABYTE,
        }),
      };

    case ErrorCode.UploadNotFound:
      return { title: failed, subtitle: intl.string(t.ATTACHMENT_UPLOAD_ABORT_CLOUD_NOT_FOUND_BODY) };

    case ErrorCode.MissingPermissions:
      return { title: failed, subtitle: intl.string(t.MISSING_PERMISSION_ERROR_BODY) };

    default:
      return { title: failed, subtitle: intl.string(t.UPLOAD_AREA_UPLOAD_FAILED_RETRY_HELP) };
  }
};
