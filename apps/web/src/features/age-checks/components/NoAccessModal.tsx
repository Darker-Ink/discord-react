import type { SpaceGate } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ExpressiveModal, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { AGE_GATE_GRAPHIC } from '@/features/age-checks/lib/artwork';
import { getGateTexts } from '@/features/age-checks/lib/gateTexts';
import { ageCheckModals } from '@/features/age-checks/modals';

export interface NoAccessModalProps extends ModalRenderProps {
  gate: NonNullable<SpaceGate>;
}

/** Says that the user can't open a server for adults, and what they can do about it. */
export const NoAccessModal = ({ gate, ...props }: NoAccessModalProps) => {
  const { title, description, actionText } = getGateTexts(gate, true);

  const actions: ModalAction[] = [
    {
      text: intl.string(actionText ? t.NO_THANKS : t.GO_BACK),
      variant: 'secondary',
      onClick: props.onClose,
    },
    ...(actionText ? [{ text: actionText, onClick: () => void ageCheckModals.ageCheck.open() }] : []),
  ];

  return (
    <ExpressiveModal
      {...props}
      gradientColor="blue"
      graphic={AGE_GATE_GRAPHIC}
      title={title}
      subtitle={description}
      actions={actions}
    />
  );
};
