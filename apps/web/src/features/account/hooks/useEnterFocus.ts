import { ModalTransitionState, type ModalRenderProps } from 'discord-mana';
import { useEffect, useRef } from 'react';

/** For the first field of a modal. It gets the focus when the modal is there, and again when a captcha over it closes. */
export const useEnterFocus = (transitionState: ModalRenderProps['transitionState']) => {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (transitionState === ModalTransitionState.ENTERED) {
      ref.current?.focus();
    }
  }, [transitionState]);

  return ref;
};
