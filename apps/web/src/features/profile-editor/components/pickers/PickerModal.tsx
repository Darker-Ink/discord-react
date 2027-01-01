import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Button,
  Heading,
  LegacyModalCloseButton,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  ModalRoot,
  ModalSize,
  Spinner,
  type ModalRenderProps,
} from 'discord-mana';
import type { ReactNode } from 'react';
import type { Picker } from '@/features/profile-editor/hooks/usePicker';
import styles from './PickerModal.module.css';

/** What a picker is opened with. */
export interface PickerProps extends ModalRenderProps {
  /** Null for the main profile. */
  guildId: string | null;
}

interface PickerModalProps extends ModalRenderProps {
  title: string;
  picker: Picker;

  /** As wide as what's in it. */
  isFitted?: boolean;

  /** What there is to pick from, and then how it looks. */
  children: ReactNode;
}

/** Pick something on the left, see it on the right. */
export const PickerModal = ({
  title,
  picker: { isLoading, canApply, apply },
  isFitted = false,
  children,
  transitionState,
  onClose,
}: PickerModalProps) => {
  if (isLoading) {
    return (
      <ModalRoot transitionState={transitionState} size={ModalSize.DYNAMIC} aria-label={title} className={styles.modal}>
        <Spinner className={styles.spinner} />
      </ModalRoot>
    );
  }

  const confirm = () => {
    apply();
    void onClose();
  };

  return (
    <ModalRoot
      transitionState={transitionState}
      size={ModalSize.MEDIUM}
      className={clsx(styles.modal, isFitted && styles.fitted)}
    >
      <LegacyModalHeader separator={false} className={styles.header}>
        <Heading variant="heading-lg/semibold">{title}</Heading>

        <LegacyModalCloseButton
          className={clsx(styles.close, isFitted && styles.inside)}
          onClick={() => void onClose()}
        />
      </LegacyModalHeader>

      <ModalContent className={styles.content} scrollbarType="none">
        {children}
      </ModalContent>

      <LegacyModalFooter className={styles.footer}>
        <Button
          variant="primary"
          text={intl.string(t.USER_SETTINGS_COLLECTIBLES_APPLY_BUTTON)}
          disabled={!canApply}
          onClick={confirm}
        />

        <Button variant="secondary" text={intl.string(t.CANCEL)} onClick={() => void onClose()} />
      </LegacyModalFooter>
    </ModalRoot>
  );
};
