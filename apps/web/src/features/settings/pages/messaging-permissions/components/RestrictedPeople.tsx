import { intl, t } from '@discord/i18n';
import { Clickable, DenyIcon, EyeSlashIcon, Text } from 'discord-mana';
import { useState } from 'react';
import {
  useRestrictedPeople,
  type Restriction,
} from '@/features/settings/pages/messaging-permissions/hooks/useRestrictedPeople';
import { RestrictedPerson } from './RestrictedPerson';
import styles from './RestrictedPeople.module.css';

const PAGE_SIZE = 5;

const HEADERS = {
  blocked: {
    icon: DenyIcon,
    title: t.USER_SETTINGS_BLOCKED_USERS_V2,

    formatCount: (count: number) =>
      intl.format(t.USER_SETTINGS_BLOCKED_USERS_SUBLABEL_V2, { numberOfBlockedUsers: count }),
  },
  ignored: {
    icon: EyeSlashIcon,
    title: t.USER_SETTINGS_IGNORED_USERS,

    formatCount: (count: number) =>
      intl.format(t.USER_SETTINGS_IGNORED_USERS_SUBLABEL, { numberOfIgnoredUsers: count }),
  },
};

const RestrictedPeople = ({ restriction }: { restriction: Restriction }) => {
  const userIds = useRestrictedPeople(restriction);
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const { icon: Icon, title, formatCount } = HEADERS[restriction];
  const hiddenCount = userIds.length - shownCount;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.icon}>
          <Icon />
        </div>

        <div className={styles.text}>
          <Text variant="body-md/semibold" color="interactive-text-active">
            {intl.string(title)}
          </Text>

          <Text variant="body-md/medium" color="text-default">
            {formatCount(userIds.length)}
          </Text>
        </div>
      </div>

      <div className={styles.people}>
        {userIds.slice(0, shownCount).map((userId) => (
          <RestrictedPerson key={userId} userId={userId} restriction={restriction} isLast={userId === userIds.at(-1)} />
        ))}
      </div>

      {hiddenCount > 0 && (
        <div className={styles.footer}>
          <Clickable className={styles.more} onClick={() => setShownCount(shownCount + PAGE_SIZE)}>
            <Text variant="body-sm/semibold" color="text-default">
              {intl.format(t.USER_SETTINGS_RESTRICTED_USERS_SHOW_MORE_LABEL, {
                numberOfUsers: Math.min(hiddenCount, PAGE_SIZE),
              })}
            </Text>
          </Clickable>
        </div>
      )}
    </div>
  );
};

export const BlockedPeople = () => <RestrictedPeople restriction="blocked" />;

export const IgnoredPeople = () => <RestrictedPeople restriction="ignored" />;
