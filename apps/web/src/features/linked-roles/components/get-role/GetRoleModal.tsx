import type { ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useRoleCheck } from '@/features/linked-roles/hooks/useRoleCheck';
import { groupRequirements } from '@/features/linked-roles/lib/requirementGroups';
import { useGuild } from '@/shared/hooks/useEntities';
import { AccountsStep } from './AccountsStep';
import { ConnectedStep } from './ConnectedStep';
import { GrantedStep } from './GrantedStep';

interface GetRoleModalProps extends ModalRenderProps {
  guildId: string;
  roleId: string;
}

/** Connects what a linked role asks for, and gets the role with it. */
export const GetRoleModal = ({ guildId, roleId, ...props }: GetRoleModalProps) => {
  const guild = useGuild(guildId);
  const role = guild?.roles[roleId];
  const { requirements, isMet, count } = useRoleCheck(guildId, roleId);
  const groups = groupRequirements(requirements ?? []);

  /** The account that the user went to connect. */
  const [lastKey, setLastKey] = useState<string>();

  /** How many checks there had been when they did, for each account. */
  const [attempts, setAttempts] = useState<Partial<Record<string, number>>>({});

  const [isGranted, setIsGranted] = useState(false);

  const connected = groups.find(({ key, isMet: isEnough }) => key === lastKey && isEnough);

  if (!guild || !role) {
    return null;
  }

  if (isGranted) {
    return <GrantedStep {...props} guild={guild} role={role} requirements={requirements} />;
  }

  if (connected) {
    const { connection_type: type, identity_connected_account_type: gameService, application } = connected.first;

    return (
      <ConnectedStep {...props} type={gameService ?? type} app={application} onDone={() => setLastKey(undefined)} />
    );
  }

  const connect = (key: string) => {
    setLastKey(key);
    setAttempts((current) => ({ ...current, [key]: count }));
  };

  return (
    <AccountsStep
      {...props}
      guild={guild}
      role={role}
      requirements={requirements}
      groups={groups}
      isMet={isMet}
      failedKeys={groups.flatMap(({ key }) => ((attempts[key] ?? count) < count ? [key] : []))}
      onConnect={connect}
      onGranted={() => setIsGranted(true)}
    />
  );
};
