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

  /** There's only one button without it. */
  cancelText?: string;

  isDestructive?: boolean;

  /** With the look of a confirm, it closes when this is done. */
  onConfirm?: () => unknown;

  onCancel?: () => unknown;
  children: string;
}

/** The older look that a few of the settings still have. */
export const QuestionModal = ({
  look,
  title,
  confirmText,
  cancelText,
  isDestructive = false,
  onConfirm,
  onCancel,
  transitionState,
  onClose,
  children,
}: QuestionModalProps) => {
  const confirm = async () => {
    if (look === 'confirm') {
      await onConfirm?.();
      onClose();
    } else {
      onClose();
      onConfirm?.();
    }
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
      <ModalForm className={styles.form} onSubmit={() => void confirm()}>
        <LegacyModalHeader separator={look === 'alert'}>
          <Heading variant="heading-lg/semibold">{title}</Heading>
        </LegacyModalHeader>

        <ModalContent className={styles.content}>
          <Text variant="body-md/normal" color="text-default">
            {children}
          </Text>
        </ModalContent>

        <LegacyModalFooter className={styles.footer} wrap={FlexWrap.WRAP}>
          <LegacyButton type="submit" autoFocus color={isDestructive ? ButtonColors.RED : undefined}>
            {confirmText}
          </LegacyButton>

          {cancelText && (
            <LegacyButton color={ButtonColors.PRIMARY} onClick={cancel}>
              {cancelText}
            </LegacyButton>
          )}
        </LegacyModalFooter>
      </ModalForm>
    </ModalRoot>
  );
};
