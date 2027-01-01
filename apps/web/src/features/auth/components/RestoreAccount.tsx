import { intl, t } from '@discord-react/intl';
import { Button, Stack } from 'discord-mana';
import { RESTORABLE_TEXTS, type RestorableIssue } from '@/features/auth/lib/restorableIssues';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './RestoreAccount.module.css';

interface RestoreAccountProps {
  issue: RestorableIssue;
  onRestore: () => void;
  onCancel: () => void;
}

export const RestoreAccount = ({ issue, onRestore, onCancel }: RestoreAccountProps) => (
  <AuthBox>
    <Stack gap={20}>
      <AuthHeader
        title={intl.string(RESTORABLE_TEXTS[issue].title)}
        description={intl.string(RESTORABLE_TEXTS[issue].description)}
      />

      <Stack gap={8}>
        <Button text={intl.string(t._RETURN_TO_LOGIN)} fullWidth onClick={onCancel} />

        <div className={styles.restore}>
          {intl.format(t.ACCOUNT_SCHEDULED_FOR_DELETION_CANCEL, { onClick: onRestore })}
        </div>
      </Stack>
    </Stack>
  </AuthBox>
);
