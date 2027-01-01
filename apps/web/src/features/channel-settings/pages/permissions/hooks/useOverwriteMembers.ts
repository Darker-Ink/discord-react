import { OverwriteType } from 'discord-api-types/v10';
import { useEffect, useMemo } from 'react';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import { client } from '@/shared/lib/client';

/** The members with permissions of their own. It gets the ones that aren't loaded. */
export const useOverwriteMembers = () => {
  const { channel, guild } = useOpenChannel();
  const people = useGuildPeople(guild.id);

  const ids = useMemo(() => {
    const overwrites = channel.permission_overwrites ?? [];

    return overwrites.filter(({ type }) => type === OverwriteType.Member).map(({ id }) => id);
  }, [channel.permission_overwrites]);

  useEffect(() => {
    if (ids.length > 0) {
      client.members.request(guild.id, ids);
    }
  }, [guild.id, ids]);

  return useMemo(() => people.filter(({ id }) => ids.includes(id)), [people, ids]);
};
