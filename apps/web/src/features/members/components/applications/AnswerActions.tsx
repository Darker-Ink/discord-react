import type { GuildJoinRequest } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChatIcon, CircleCheckIcon, CircleXIcon, Clickable, Text, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import { useApplicationActions } from '@/features/members/hooks/useApplicationActions';
import styles from './AnswerActions.module.css';

const ICON_SIZE = 20;

interface ActionProps {
  Icon: ComponentType<IconProps>;
  label: string;
  onClick: () => void;
  isDisabled: boolean;
}

const Action = ({ Icon, label, onClick, isDisabled }: ActionProps) => (
  <Clickable
    className={clsx(styles.action, isDisabled && styles.disabled)}
    aria-label={label}
    aria-disabled={isDisabled}
    onClick={isDisabled ? undefined : onClick}
  >
    <Icon size="custom" width={ICON_SIZE} height={ICON_SIZE} color="currentColor" />

    <Text variant="body-sm/normal" color="none">
      {label}
    </Text>
  </Clickable>
);

/** Lets someone in, or not. */
export const AnswerActions = ({ request }: { request: GuildJoinRequest }) => {
  const { approve, reject, interview, isBusy } = useApplicationActions(request);

  return (
    <div className={styles.actions}>
      <Action
        Icon={CircleCheckIcon}
        label={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPROVE_APPLICATION)}
        onClick={approve}
        isDisabled={isBusy}
      />

      <Action
        Icon={CircleXIcon}
        label={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_DENY_APPLICATION)}
        onClick={reject}
        isDisabled={isBusy}
      />

      {!request.interview_channel_id && (
        <Action
          Icon={ChatIcon}
          label={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_INTERVIEW)}
          onClick={interview}
          isDisabled={isBusy}
        />
      )}
    </div>
  );
};
