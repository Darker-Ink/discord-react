import type { Guild } from '@discord/core';
import { GuildMFALevel } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import { useIsOwner } from './useIsOwner';

/** Whether moderators need two-factor authentication. */
export const useMfaRequirement = (guild: Guild) => {
  const { isOwner, hasMfa } = useIsOwner(guild);

  const change = (isOn: boolean) => {
    const level = isOn ? GuildMFALevel.Elevated : GuildMFALevel.None;

    void client.guilds.setMfaLevel(guild.id, level).catch(() => {});
  };

  return { isOn: guild.mfa_level === GuildMFALevel.Elevated, isOwner, hasMfa, canChange: isOwner && hasMfa, change };
};
