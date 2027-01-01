import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { confirmations } from '@discord/settings';
import { ConfirmModal, type ModalRenderProps } from 'discord-mana';
import type { ConfirmContent } from '@/features/modals/lib/defineConfirm';

type ConfirmDialogProps = ConfirmContent & ModalRenderProps;

export const ConfirmDialog = ({
  setting,
  settingLabel = intl.string(t.DONT_ASK_AGAIN),
  onConfirm,
  ...props
}: ConfirmDialogProps) => {
  const [dontAskAgain, setDontAskAgain] = useState(false);

  return (
    <ConfirmModal
      {...props}
      checkboxProps={setting && { label: settingLabel, checked: dontAskAgain, onChange: setDontAskAgain }}
      onConfirm={async (setError) => {
        await onConfirm?.(setError);

        if (setting && dontAskAgain) {
          confirmations.set(setting, false);
        }
      }}
    />
  );
};
