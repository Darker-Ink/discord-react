import type { Guild } from '@discord/core';
import type { ModalRenderProps } from 'discord-mana';

export interface StepProps extends Pick<ModalRenderProps, 'transitionState'> {
  onClose: () => void;
}

export interface ConfirmStepProps extends StepProps {
  /** Where the boosts go. */
  guild: Guild;

  count: number;
  isPending: boolean;
  error?: string;
  onConfirm: () => void;
}
