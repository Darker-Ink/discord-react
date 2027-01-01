import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BaseModal, clearPersistedSearch, ModalHeader, Spinner, type ModalRenderProps } from 'discord-mana';
import { useEffect, useState } from 'react';
import { downloadGif, GifPicker, type ShownGif } from '@/features/gifs';
import styles from './ChooseGifModal.module.css';

/** Of the modal, in pixels. */
const WIDTH = 480;

export interface ChooseGifModalProps extends ModalRenderProps {
  onChoose: (gif: File) => void;
}

/** The GIFs from the message input, for a picture. */
export const ChooseGifModal = ({ onChoose, transitionState, onClose }: ChooseGifModalProps) => {
  const [isLoading, setIsLoading] = useState(false);

  // Or the next message would start with this search.
  useEffect(() => clearPersistedSearch, []);

  const choose = async (gif: ShownGif) => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);

    try {
      const file = await downloadGif(gif);

      onClose();
      onChoose(file);
    } catch {
      // Discord says nothing. They can pick another one.
      setIsLoading(false);
    }
  };

  return (
    <BaseModal
      transitionState={transitionState}
      onClose={onClose}
      aria-label={intl.string(t.SELECT_IMAGE_MODAL_CHOOSE_GIF)}
    >
      <ModalHeader title={intl.string(t.SELECT_IMAGE_MODAL_CHOOSE_GIF)} />

      <div className={styles.content}>
        <GifPicker
          className={clsx(styles.picker, isLoading && styles.loading)}
          width={WIDTH}
          hasFavorites={false}
          onSelect={(gif) => void choose(gif)}
        />

        {isLoading && <Spinner className={styles.spinner} />}
      </div>
    </BaseModal>
  );
};
