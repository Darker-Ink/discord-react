import { getErrorMessage, type LoginIssue } from '@discord-react/core';
import { Anchor, Button, InlineNotice, Stack } from 'discord-mana';
import { useRequest } from '@/features/auth/hooks/useRequest';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './RestoreAccount.module.css';

type RestorableIssue = Extract<LoginIssue, 'disabled' | 'scheduled-for-deletion'>;

const TEXTS: Record<RestorableIssue, { title: string; description: string }> = {
  disabled: {
    title: 'Account Disabled',
    description: "You cannot use it while it's disabled.",
  },

  'scheduled-for-deletion': {
    title: 'Account Scheduled for Deletion',
    description: 'Your account is scheduled to self-destruct soon.',
  },
};

interface RestoreAccountProps {
  issue: RestorableIssue;
  onRestore: () => Promise<void>;
  onCancel: () => void;
}

export const RestoreAccount = ({ issue, onRestore, onCancel }: RestoreAccountProps) => {
  const { run, error } = useRequest(onRestore);

  return (
    <AuthBox>
      <Stack gap={20}>
        <AuthHeader {...TEXTS[issue]} />
        {error !== null && <InlineNotice type="critical" role="alert" message={getErrorMessage(error)} />}

        <Stack gap={8}>
          <Button text="Return to Login" fullWidth onClick={onCancel} />

          <div className={styles.restore}>
            Change your mind? <Anchor onClick={() => void run()}>Restore Account</Anchor>
          </div>
        </Stack>
      </Stack>
    </AuthBox>
  );
};
