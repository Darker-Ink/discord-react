import type { CheckedRequirement, Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, ScrollerThin, showToast, Spinner, Text, type ModalRenderProps } from 'discord-mana';
import { useEffect, useEffectEvent, useState } from 'react';
import { useRoleChannels } from '@/features/linked-roles/hooks/useRoleChannels';
import { needsService, type RequirementGroup } from '@/features/linked-roles/lib/requirementGroups';
import { useCurrentUser, useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { ManageConnectionsButton } from './ManageConnectionsButton';
import { RequirementCard } from './RequirementCard';
import { UsageNotice } from './UsageNotice';
import styles from './AccountsStep.module.css';

interface AccountsStepProps extends ModalRenderProps {
  guild: Guild;
  role: Role;
  requirements: CheckedRequirement[][] | undefined;

  /** All that's asked of each account. */
  groups: RequirementGroup[];

  /** Whether that's enough for the role. */
  isMet: boolean;

  /** Accounts that were connected and still aren't enough. */
  failedKeys: string[];

  onConnect: (key: string) => void;
  onGranted: () => void;
}

const getIntroduction = (requirements: unknown[][]) => {
  if (requirements.length > 1) {
    return t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_HEADER_TEXT_ANY;
  }

  return requirements[0]?.length === 1
    ? t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_HEADER_TEXT_ONE
    : t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_HEADER_TEXT_ALL;
};

/** The accounts that the role needs, and which ones the user has. */
export const AccountsStep = ({
  guild,
  role,
  requirements,
  groups,
  isMet,
  failedKeys,
  onConnect,
  onGranted,
  ...props
}: AccountsStepProps) => {
  const roleIds = useMember(guild.id, useCurrentUser()?.id)?.roles;
  const hasRole = roleIds?.includes(role.id) ?? false;
  const channels = useRoleChannels(guild.id, role.id);

  /** Waits for the role. */
  const [isFinishing, setIsFinishing] = useState(false);

  const finish = async () => {
    setIsFinishing(true);

    try {
      await client.roles.claim(guild.id, role.id);
    } catch {
      setIsFinishing(false);
      showToast({ text: intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
    }
  };

  const showGranted = useEffectEvent(() => {
    if (channels.length > 0) {
      onGranted();
    } else {
      props.onClose();
    }
  });

  useEffect(() => {
    if (isFinishing && hasRole) {
      showGranted();
    }
  }, [isFinishing, hasRole]);

  return (
    <Modal
      {...props}
      title={intl.string(t.CONNECT_ACCOUNT_TITLE)}
      actions={[
        {
          variant: 'primary',
          text: intl.string(t.FINISH),
          disabled: !isMet || isFinishing,
          onClick: () => void finish(),
        },
      ]}
      actionBarInput={needsService(requirements) ? <ManageConnectionsButton onClose={props.onClose} /> : undefined}
    >
      {requirements ? (
        <>
          <Text variant="body-md/medium" color="text-default">
            {intl.format(getIntroduction(requirements), { roleName: role.name })}
          </Text>

          <ScrollerThin className={styles.list}>
            {groups.map((group) => (
              <RequirementCard
                key={group.key}
                group={group}
                hasFailed={failedKeys.includes(group.key)}
                onConnect={() => onConnect(group.key)}
              />
            ))}
          </ScrollerThin>

          <UsageNotice variant="body-xs/normal" className={styles.usage} onLeave={props.onClose} />
        </>
      ) : (
        <Spinner className={styles.list} />
      )}
    </Modal>
  );
};
