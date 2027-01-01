import type { MfaAnswer, MfaChallenge } from '@discord-react/core';
import { MfaCheck } from '@/features/account';
import { AuthBox } from './AuthBox';
import styles from './MfaForm.module.css';

interface MfaFormProps {
  challenge: MfaChallenge;

  /** What it throws is shown under the field. */
  onAnswer: (answer: MfaAnswer) => Promise<void>;

  onCancel: () => void;
}

export const MfaForm = ({ challenge, onAnswer, onCancel }: MfaFormProps) => (
  <AuthBox withoutPadding>
    <div className={styles.check}>
      <MfaCheck challenge={challenge} onAnswer={onAnswer} onClose={onCancel} />
    </div>
  </AuthBox>
);
