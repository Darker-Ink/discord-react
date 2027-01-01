import { CircleErrorIcon, Text } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import styles from './RiskyRoleNotice.module.css';

/** Warns that an answer gives out a role that can do a lot. */
export const RiskyRoleNotice = ({ permissions }: { permissions: string[] }) => (
  <div className={styles.notice}>
    <CircleErrorIcon className={styles.icon} size="custom" width={16} height={16} color="currentColor" />

    <Text variant="body-sm/normal">
      {intl.format(t.ROLE_PROMPT_ROLE_IS_POWERFUL, { permissions: permissions.join(', ') })}
    </Text>
  </div>
);
