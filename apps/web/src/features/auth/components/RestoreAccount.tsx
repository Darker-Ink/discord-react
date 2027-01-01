import type { LoginIssue } from '@discord-react/core';
import { intl, t, type PlainMessage } from '@discord-react/intl';
import { Button, Stack } from 'discord-mana';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './RestoreAccount.module.css';

type RestorableIssue = Extract<LoginIssue, 'disabled' | 'scheduled-for-deletion'>;

const TEXTS: Record<RestorableIssue, { title: PlainMessage; description: PlainMessage }> = {
  disabled: {
    title: t.ACCOUNT_DISABLED_TITLE,
    description: t.ACCOUNT_DISABLED_DESCRIPTION,
  },

  'scheduled-for-deletion': {
    title: t.ACCOUNT_SCHEDULED_FOR_DELETION_TITLE,
    description: t.ACCOUNT_SCHEDULED_FOR_DELETION_DESCRIPTION,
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
      <AuthHeader title={intl.string(TEXTS[issue].title)} description={intl.string(TEXTS[issue].description)} />

      <Stack gap={8}>
        <Button text={intl.string(t._RETURN_TO_LOGIN)} fullWidth onClick={onCancel} />

        <div className={styles.restore}>
          {intl.format(t.ACCOUNT_SCHEDULED_FOR_DELETION_CANCEL, { onClick: onRestore })}
        </div>
      </Stack>
    </Stack>
  </AuthBox>
);
