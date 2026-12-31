import { useState } from 'react';
import { confirmations } from '@discord-react/settings';
import { ConfirmModal, type ModalRenderProps } from 'discord-mana';
import type { ConfirmContent } from '@/features/modals/lib/defineConfirm';

type ConfirmDialogProps = ConfirmContent & ModalRenderProps;

export const ConfirmDialog = ({ setting, onConfirm, ...props }: ConfirmDialogProps) => {
  const [dontAskAgain, setDontAskAgain] = useState(false);

  return (
    <ConfirmModal
      {...props}
      checkboxProps={setting && { label: "Don't ask again", checked: dontAskAgain, onChange: setDontAskAgain }}
      onConfirm={async (setError) => {
        await onConfirm?.(setError);

        if (setting && dontAskAgain) {
          confirmations.set(setting, false);
        }
      }}
    />
  );
};
