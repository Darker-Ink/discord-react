/* eslint-disable text/no-hardcoded-text -- Discord does not have this state. Whether it stays is still open. */
import type { MfaMethod } from '@discord-react/core';
import { intl } from '@discord-react/intl';
import { ChevronSmallRightIcon, Clickable, Text } from 'discord-mana';
import { MFA_METHODS } from '@/features/auth/lib/mfaMethods';
import styles from './MfaMethodList.module.css';

interface MfaMethodListProps {
  methods: MfaMethod[];
  onSelect: (method: MfaMethod) => void;
}

export const MfaMethodList = ({ methods, onSelect }: MfaMethodListProps) => {
  if (methods.length === 0) {
    return (
      <Text className={styles.empty} variant="body-md/normal">
        This account only has a security key, and those only work on discord.com. Add an authenticator app there to log
        in here.
      </Text>
    );
  }

  return (
    <ul className={styles.list}>
      {methods.map((method) => (
        <li key={method}>
          <Clickable className={styles.method} onClick={() => onSelect(method)}>
            <Text variant="body-md/semibold">{intl.string(MFA_METHODS[method].name)}</Text>
            <ChevronSmallRightIcon size="refresh_sm" color="currentColor" aria-hidden />
          </Clickable>
        </li>
      ))}
    </ul>
  );
};
