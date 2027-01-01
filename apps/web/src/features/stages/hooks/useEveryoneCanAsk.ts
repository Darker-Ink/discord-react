import { Permissions, type Channel } from '@discord/core';
import { applyOverwrite, findOverwrite } from '@/features/channels/lib/permissions';
import { run } from '@/features/stages/lib/stageActions';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Whether everyone may raise their hand, and how to change that. */
export const useEveryoneCanAsk = (channel: Channel) => {
  const { id, guild_id: guildId = '' } = channel;
  const guild = useGuild(guildId);
  const { can } = usePermissions(id);
  const overwrite = findOverwrite(channel, guildId);
  const allow = BigInt(overwrite?.allow ?? 0);
  const deny = BigInt(overwrite?.deny ?? 0);
  const role = BigInt(guild?.roles[guildId]?.permissions ?? 0);
  const isAllowed = (applyOverwrite(role, overwrite) & Permissions.RequestToSpeak) !== 0n;

  const setAllowed = (isOn: boolean) => {
    const [added, removed] = isOn ? [allow, deny] : [deny, allow];
    const next = [added | Permissions.RequestToSpeak, removed & ~Permissions.RequestToSpeak];
    const [nextAllow, nextDeny] = isOn ? next : [next[1], next[0]];

    run(
      client.channels.setOverwrite(id, { id: guildId, type: 0, allow: String(nextAllow), deny: String(nextDeny) }),
    );
  };

  return {
    isAllowed,
    canChange: can(Permissions.ManageChannels) || can(Permissions.ManageRoles),
    setAllowed,
  };
};
