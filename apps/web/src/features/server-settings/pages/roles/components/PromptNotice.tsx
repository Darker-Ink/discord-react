import { hasFlag, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { RoleFlags } from 'discord-api-types/v10';
import { clsx } from 'clsx';
import { CircleErrorIcon, Text } from 'discord-mana';
import { hasRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import styles from './PromptNotice.module.css';

/** Says that people can pick the role themselves, in onboarding. */
export const PromptNotice = ({ role: { flags, permissions }, className }: { role: Role; className?: string }) => {
  const isPowerful = hasRiskyPermissions(permissions);

  return (
    hasFlag(flags, RoleFlags.InPrompt) && (
      <div className={clsx(styles.notice, className)}>
        <CircleErrorIcon
          size="custom"
          width={16}
          height={16}
          color="currentColor"
          className={clsx(styles.icon, isPowerful && styles.powerful)}
        />

        <Text variant="body-sm/normal">
          {intl.string(isPowerful ? t.ROLE_IN_PROMPT_POWERFUL_NOTICE_TEXT : t.ROLE_IN_PROMPT_NOTICE_TEXT)}
        </Text>
      </div>
    )
  );
};
