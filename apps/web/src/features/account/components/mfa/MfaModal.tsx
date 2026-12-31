import { BaseModal, type ModalRenderProps } from 'discord-mana';
import type { MfaAnswer, MfaChallenge } from '@/features/account/lib/mfa';
import { finishMfa } from '@/features/account/lib/mfaActions';
import { MfaCheck } from './MfaCheck';

export interface MfaModalProps extends ModalRenderProps {
  challenge: MfaChallenge;
  onToken: (token: string) => void;
}

export const MfaModal = ({ challenge, onToken, ...props }: MfaModalProps) => {
  const handleAnswer = async (answer: MfaAnswer) => {
    onToken(await finishMfa(challenge.ticket, answer));
    props.onClose();
  };

  return (
    <BaseModal {...props} size="sm" aria-label="Multi-Factor Authentication">
      <MfaCheck challenge={challenge} onAnswer={handleAnswer} onClose={props.onClose} />
    </BaseModal>
  );
};
