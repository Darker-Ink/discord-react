import { useState } from 'react';
import { showToast, type ButtonProps } from 'discord-mana';
import { ActionRow } from '@/features/users/components/ActionRow';

interface OneTimeActionProps extends Pick<ButtonProps, 'variant'> {
  title: string;
  description: string;
  buttonText: string;
  doneText: string;
  onRun: () => Promise<unknown>;
}

/** An action whose button stays off once it worked. */
export const OneTimeAction = ({ buttonText, doneText, onRun, ...props }: OneTimeActionProps) => {
  const [isDone, setIsDone] = useState(false);

  const run = async () => {
    setIsDone(true);

    try {
      await onRun();
    } catch {
      setIsDone(false);
      showToast({ text: 'Something went wrong. Please try again.', variant: 'critical' });
    }
  };

  return (
    <ActionRow {...props} buttonText={isDone ? doneText : buttonText} disabled={isDone} onClick={() => void run()} />
  );
};
