import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import { describeUploadError, formatUploadLimit, type UploadErrorProps } from './uploadErrors';

export const uploadModals = {
  uploadFailed: defineAlert((props: UploadErrorProps) => ({
    ...describeUploadError(props),
    isButtonFocused: false,
  })),

  /** The same before anything was sent, for files that can't be added. */
  uploadRejected: defineAlert((props: UploadErrorProps) => ({
    ...describeUploadError(props),
    buttonText: intl.string(t.GOT_IT),
  })),

  /** For files that fit on their own, but not together. */
  uploadsTooLarge: defineAlert(({ maxSize }: { maxSize: number }) => ({
    title: intl.string(t.UPLOAD_AREA_TOO_LARGE_TITLE),
    subtitle: intl.formatToPlainString(t.UPLOAD_AREA_REQUEST_LIMIT_HELP, { maxSize: formatUploadLimit(maxSize) }),
    buttonText: intl.string(t.GOT_IT),
  })),

  /** For several files that failed for different reasons, like emoji. */
  filesFailed: defineModal(() =>
    import('@/features/message-modals/components/FilesFailedModal').then((module) => module.FilesFailedModal),
  ),

  uploadBlocked: defineModal(() =>
    import('@/features/message-modals/components/UploadBlockedModal').then((module) => module.UploadBlockedModal),
  ),

  preparingFiles: defineModal(() =>
    import('@/features/message-modals/components/PreparingFilesModal').then((module) => module.PreparingFilesModal),
  ),

  cancelUpload: defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
    title: intl.string(t.WIDGETS_CLIPS_GALLERY_CANCEL_UPLOAD_TITLE),
    subtitle: intl.string(t.WIDGETS_CLIPS_GALLERY_CANCEL_UPLOAD_BODY),
    confirmText: intl.string(t.CANCEL),
    cancelText: intl.string(t.NEVER_MIND),
    onConfirm,
  })),

  editAttachment: defineModal(() =>
    import('@/features/message-modals/components/EditAttachmentModal').then((module) => module.EditAttachmentModal),
  ),
};
