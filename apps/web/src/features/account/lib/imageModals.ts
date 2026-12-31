import { defineModal } from '@/features/modals';

/** For the image of an account, a server or anything else in `cropShapes`. */
export const selectImage = defineModal(() =>
  import('@/features/account/components/avatar/SelectImageModal').then((module) => module.SelectImageModal),
);

export const cropImage = defineModal(() =>
  import('@/features/account/components/avatar/CropImageModal').then((module) => module.CropImageModal),
);

export const removeAvatar = defineModal(() =>
  import('@/features/account/components/avatar/RemoveAvatarModal').then((module) => module.RemoveAvatarModal),
);
