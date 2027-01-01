import {
  ButtonColors,
  FlexWrap,
  Heading,
  LegacyButton,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  ModalRoot,
  ModalSize,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { ModalForm } from '@/features/modals';
import styles from './QuestionModal.module.css';

interface QuestionModalProps extends ModalRenderProps {
  /** Which of the two old looks it has. They only differ in their spaces. */
  look: 'alert' | 'confirm';

  title: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => unknown;
  onCancel?: () => unknown;
  children: string;
}

/** The older look that a few of the settings still have. It closes right away, without waiting for what it does. */
export const QuestionModal = ({
  look,
  title,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  transitionState,
  onClose,
  children,
}: QuestionModalProps) => {
  const confirm = () => {
    onClose();
    onConfirm();
  };

  const cancel = () => {
    onClose();
    onCancel?.();
  };

  return (
    <ModalRoot
      className={styles[look]}
      transitionState={transitionState}
      size={look === 'alert' ? ModalSize.DYNAMIC : ModalSize.SMALL}
      aria-label={title}
    >
      <ModalForm className={styles.form} onSubmit={confirm}>
        <LegacyModalHeader separator={look === 'alert'}>
          <Heading variant="heading-lg/semibold">{title}</Heading>
        </LegacyModalHeader>

        <ModalContent className={styles.content}>
          <Text variant="body-md/normal" color="text-default">
            {children}
          </Text>
        </ModalContent>

        <LegacyModalFooter className={styles.footer} wrap={FlexWrap.WRAP}>
          <LegacyButton type="submit" autoFocus>
            {confirmText}
          </LegacyButton>

          <LegacyButton color={ButtonColors.PRIMARY} onClick={cancel}>
            {cancelText}
          </LegacyButton>
        </LegacyModalFooter>
      </ModalForm>
    </ModalRoot>
  );
};
