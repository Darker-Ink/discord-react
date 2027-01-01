import { cropImage } from '@/features/account/lib/imageModals';
import { profileDraft } from './profileValues';

/** `onDone` is for when they kept it, and didn't close the modal. */
export const changeIcon = (file: File, onDone?: () => void) => {
  void cropImage.open({
    file,
    shape: 'guildIcon',

    onCrop: (icon) => {
      profileDraft.change({ icon });
      onDone?.();
    },
  });
};
