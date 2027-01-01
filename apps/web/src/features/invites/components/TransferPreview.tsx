import { intl, t } from '@discord/i18n';
import { Avatar, Text, getDefaultAvatarURL } from 'discord-mana';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './TransferPreview.module.css';

/** A dashed line from one avatar to the other. */
const Arrow = () => (
  <svg className={styles.arrow} width="80" height="16" viewBox="0 0 80 16" fill="none" aria-hidden>
    <path d="M6 14V5a4 4 0 0 1 4-4h61a4 4 0 0 1 4 4v7" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" />
    <path d="m72 11 3 3 3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Who a group goes from and to. */
export const TransferPreview = ({ from, to }: { from: Person; to: Person }) => (
  <div className={styles.preview}>
    <Arrow />

    <div className={styles.people}>
      <Avatar className={styles.from} size="SIZE_80" src={getDefaultAvatarURL(from, 80)} aria-hidden />
      <Avatar className={styles.to} size="SIZE_80" src={getDefaultAvatarURL(to, 80)} aria-hidden />
    </div>

    <Text className={styles.question} variant="body-md/normal">
      {intl.format(t.CONFIRM_CHANGE_DM_OWNER, {
        usernameHook: (_, key) => (
          <span key={key}>
            <Avatar className={styles.icon} size="SIZE_16" src={getDefaultAvatarURL(to, 16)} aria-hidden />{' '}
            <strong>{getDisplayName(to)}</strong>
          </span>
        ),
      })}
    </Text>
  </div>
);
