import type { LoginIssue } from '@discord-react/core';
import { Anchor, Button, Stack } from 'discord-mana';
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
  onRestore: () => void;
  onCancel: () => void;
}

export const RestoreAccount = ({ issue, onRestore, onCancel }: RestoreAccountProps) => (
  <AuthBox>
    <Stack gap={20}>
      <AuthHeader {...TEXTS[issue]} />

      <Stack gap={8}>
        <Button text="Return to Login" fullWidth onClick={onCancel} />

        <div className={styles.restore}>
          Change your mind? <Anchor onClick={onRestore}>Restore Account</Anchor>
        </div>
      </Stack>
    </Stack>
  </AuthBox>
);
