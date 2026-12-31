import { getErrorMessage, type LoginIssue } from '@discord-react/core';
import { Button, InlineNotice, Stack } from 'discord-mana';
import { useRequest } from '@/features/auth/hooks/useRequest';
import { AuthBox } from './AuthBox';

type RestorableIssue = Extract<LoginIssue, 'disabled' | 'scheduled-for-deletion'>;

const TEXTS: Record<RestorableIssue, { title: string; description: string }> = {
  disabled: {
    title: 'Account Disabled',
    description: "You can't use it while it's disabled.",
  },

  'scheduled-for-deletion': {
    title: 'Account Scheduled for Deletion',
    description: 'Discord will delete your account soon, unless you restore it.',
  },
};

interface RestoreAccountProps {
  issue: RestorableIssue;
  onRestore: () => Promise<void>;
  onCancel: () => void;
}

export const RestoreAccount = ({ issue, onRestore, onCancel }: RestoreAccountProps) => {
  const { run, isLoading, error } = useRequest(onRestore);

  return (
    <AuthBox {...TEXTS[issue]}>
      {error !== null && <InlineNotice type="critical" role="alert" message={getErrorMessage(error)} />}

      <Stack gap={8}>
        <Button text="Return to Login" fullWidth onClick={onCancel} />
        <Button variant="secondary" text="Restore account" fullWidth loading={isLoading} onClick={() => void run()} />
      </Stack>
    </AuthBox>
  );
};
