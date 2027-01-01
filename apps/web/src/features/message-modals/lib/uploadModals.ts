import { formatFileSize } from 'discord-mana';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import { describeUploadError, type UploadErrorProps } from './uploadErrors';

export const uploadModals = {
  uploadFailed: defineAlert((props: UploadErrorProps) => describeUploadError(props)),

  /** The same before anything was sent, for files that can't be added. */
  uploadRejected: defineAlert((props: UploadErrorProps) => ({ ...describeUploadError(props), buttonText: 'Got It' })),

  /** For files that fit on their own, but not together. */
  uploadsTooLarge: defineAlert(({ maxSize }: { maxSize: number }) => ({
    title: 'Your files are too powerful',
    subtitle: `Total message size must be less than ${formatFileSize(maxSize).replace('.00', '')}`,
    buttonText: 'Got It',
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
    title: 'Cancel Upload',
    subtitle: 'Are you sure you want to cancel the upload?',
    confirmText: 'Cancel',
    cancelText: 'Never mind',
    onConfirm,
  })),

  editAttachment: defineModal(() =>
    import('@/features/message-modals/components/EditAttachmentModal').then((module) => module.EditAttachmentModal),
  ),
};
