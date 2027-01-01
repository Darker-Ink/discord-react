import { intl, t } from '@discord/i18n';
import { formatMaxSize } from '@/shared/components/FileDropField/checkFile';
import { defineAlert, defineModal } from '@/features/modals';

/** For the image of an account, a server or anything else in `cropShapes`. */
export const selectImage = defineModal(() =>
  import('@/features/account/components/avatar/SelectImageModal').then((module) => module.SelectImageModal),
);

export const chooseGif = defineModal(() =>
  import('@/features/account/components/avatar/ChooseGifModal').then((module) => module.ChooseGifModal),
);

export const cropImage = defineModal(() =>
  import('@/features/account/components/avatar/CropImageModal').then((module) => module.CropImageModal),
);

export const removeAvatar = defineModal(() =>
  import('@/features/account/components/avatar/RemoveAvatarModal').then((module) => module.RemoveAvatarModal),
);

export const fileTooBig = defineAlert(({ maxSize }: { maxSize: number }) => ({
  title: intl.string(t.UPLOAD_AREA_TOO_LARGE_TITLE),
  subtitle: intl.formatToPlainString(t.UPLOAD_AREA_TOO_LARGE_HELP, { maxSize: formatMaxSize(maxSize) }),
  buttonText: intl.string(t.GOT_IT),
  role: 'dialog',
}));

export const avatarNotRemoved = defineAlert(() => ({
  title: intl.string(t.GENERIC_ERROR_TITLE),
  subtitle: intl.string(t.RECENT_AVATARS_DELETE_ERROR),
}));
