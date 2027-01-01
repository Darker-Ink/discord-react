import { ViolationAction, type Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ViolationActions.module.css';

const ActionRow = ({ children }: { children: ReactNode }) => (
  <li className={styles.action}>
    <Text tag="span" variant="heading-sm/medium" color="text-default">
      {children}
    </Text>
  </li>
);

/** None for what stays for good. */
const getEnd = ({ actions = [], max_expiration_time: end, has_indefinite_suspension: isForGood }: Classification) => {
  const isBanned = actions.some(({ action_type: type }) => type === ViolationAction.Ban);

  return end && !isForGood && !isBanned ? new Date(end) : null;
};

interface ViolationActionsProps {
  violation: Classification;
}

/** What Discord did about it. */
export const ViolationActions = ({ violation }: ViolationActionsProps) => {
  const actions = (violation.actions ?? []).flatMap(({ descriptions }) => descriptions);
  const end = getEnd(violation);

  if (actions.length === 0 && !end) {
    return null;
  }

  return (
    <div>
      <Text variant="body-sm/medium" color="text-muted">
        {intl.string(t.SAFETY_HUB_CLASSIFICATION_DETAIL_ACTIONS_TAKEN_HEADER_V2)}
      </Text>

      <ul className={styles.list}>
        {actions.map((action, index) => (
          <ActionRow key={index}>{action}</ActionRow>
        ))}

        {end && (
          <ActionRow>
            {intl.format(t.SAFETY_HUB_CLASSIFICATION_DETAIL_ACTIONS_TAKEN_VIOLATION_ACCOUNT_STATUS, {
              expirationDate: end.toLocaleDateString(intl.currentLocale, { dateStyle: 'medium' }),
            })}
          </ActionRow>
        )}
      </ul>
    </div>
  );
};
