import { useEffect, useRef, type ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import {
  ButtonColors,
  Heading,
  LegacyButton,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  ModalRoot,
  type ModalRenderProps,
} from 'discord-mana';
import styles from './LegacyConfirmModal.module.css';

interface LegacyConfirmModalProps extends ModalRenderProps {
  title: string;
  confirmText: string;
  children: ReactNode;
  onConfirm: () => void;
}

/** The old look of `ConfirmModal`, for the few questions where Discord still has it. */
export const LegacyConfirmModal = ({
  title,
  confirmText,
  children,
  onConfirm,
  transitionState,
  onClose,
}: LegacyConfirmModalProps) => {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => confirmRef.current?.focus(), []);

  const confirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <ModalRoot transitionState={transitionState}>
      <LegacyModalHeader separator={false}>
        <Heading variant="heading-lg/semibold">{title}</Heading>
      </LegacyModalHeader>

      <ModalContent className={styles.content}>{children}</ModalContent>

      <LegacyModalFooter>
        <LegacyButton buttonRef={confirmRef} color={ButtonColors.RED} onClick={confirm}>
          {confirmText}
        </LegacyButton>

        <LegacyButton color={ButtonColors.PRIMARY} className={styles.cancel} onClick={onClose}>
          {intl.string(t.CANCEL)}
        </LegacyButton>
      </LegacyModalFooter>
    </ModalRoot>
  );
};
