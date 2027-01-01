import { intl, t } from '@discord/i18n';
import { Modal, openModal, type ModalProps, type ModalRenderProps, type OpenModalOptions } from 'discord-mana';
import type { ModalOpener, OpenArgs } from './types';

export interface AlertContent extends Omit<ModalProps, keyof ModalRenderProps | 'actions'> {
  /** "Okay" when it's left out. */
  buttonText?: string;

  /** Discord gives the focus to the close button in some of them. */
  isButtonFocused?: boolean;

  /** Runs when the button is pressed, and not when it's closed another way. */
  onConfirm?: () => void;
}

/** Something to read, with one button that closes it. */
export const defineAlert = <Props extends object = object>(
  getContent: (props: Props) => AlertContent,
  defaultOptions?: OpenModalOptions,
): ModalOpener<Props> => ({
  open: async (...[props, options]: OpenArgs<Props>) => {
    const {
      buttonText = intl.string(t.OKAY),
      isButtonFocused = true,
      onConfirm,
      ...content
    } = getContent((props ?? {}) as Props);

    return openModal(
      ({ transitionState, onClose }) => (
        <Modal
          role="alertdialog"
          {...content}
          transitionState={transitionState}
          onClose={onClose}
          actions={[
            {
              text: buttonText,
              variant: 'primary',
              autoFocus: isButtonFocused,

              onClick: () => {
                onConfirm?.();
                onClose();
              },
            },
          ]}
        />
      ),
      { ...defaultOptions, ...options },
    );
  },
});
