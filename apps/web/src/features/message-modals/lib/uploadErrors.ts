import { ErrorCode } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { formatFileSize } from 'discord-mana';

const MAX_FILES = 10;
const MAX_TOTAL_SIZE_MB = 500;

export interface UploadErrorProps {
  /** The API's error code. */
  code: number;

  /** The largest file they can send here, in bytes. */
  maxFileSize: number;
}

/** "10 MB" and not "10.00 MB". */
const formatLimit = (bytes: number) => formatFileSize(bytes).replace('.00', '');

/** What went wrong with an upload, for the modal about it. */
export const describeUploadError = ({ code, maxFileSize }: UploadErrorProps) => {
  switch (code) {
    case RESTJSONErrorCodes.RequestEntityTooLarge:
      return { title: 'Your files are too powerful', subtitle: `Max file size is ${formatLimit(maxFileSize)} please.` };

    case RESTJSONErrorCodes.MaximumNumberOfAttachmentsInAMessageReached:
      return { title: 'Too many uploads!', subtitle: `You can only upload ${MAX_FILES} files at a time!` };

    case ErrorCode.EmptyFile:
      return { title: 'Upload Failed', subtitle: 'File cannot be empty' };

    case ErrorCode.TotalUploadSizeTooLarge:
      return {
        title: 'Upload Failed',
        subtitle: `Your attachment(s) are too large. Maximum total size is ${MAX_TOTAL_SIZE_MB} MB.`,
      };

    case ErrorCode.UploadNotFound:
      return {
        title: 'Upload Failed',
        subtitle: "We couldn't find your file upload. Try removing the attachment and adding it again.",
      };

    case RESTJSONErrorCodes.MissingPermissions:
      return { title: 'Upload Failed', subtitle: "You don't have permission to do that here." };

    default:
      return { title: 'Upload Failed', subtitle: 'Something went wrong, try again later' };
  }
};
