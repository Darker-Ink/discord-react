import { intl, t } from '@discord/i18n';
import { useEffect, useEffectEvent } from 'react';
import { Modal, Spinner, type ModalRenderProps } from 'discord-mana';
import styles from './PreparingFilesModal.module.css';

interface PreparingFilesModalProps extends ModalRenderProps {
  /** The modal closes when it's done. */
  prepare: () => Promise<unknown>;
}

export const PreparingFilesModal = ({ prepare, ...props }: PreparingFilesModalProps) => {
  const run = useEffectEvent(async () => {
    try {
      await prepare();
    } finally {
      props.onClose();
    }
  });

  useEffect(() => {
    void run();
  }, []);

  return (
    <Modal {...props} title={intl.string(t.UPLOADING_FILES_TITLE)} subtitle={intl.string(t.UPLOADING_LOADING_TEXT)}>
      <Spinner className={styles.spinner} />
    </Modal>
  );
};
