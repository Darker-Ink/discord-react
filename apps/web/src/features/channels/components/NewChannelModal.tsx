import type { Guild } from '@discord-react/core';
import type { ModalRenderProps } from 'discord-mana';
import { useMemo } from 'react';
import type { NewChannelOptions } from '@/features/channels/hooks/useNewChannel';
import { isTextLike } from '@/shared/lib/channels';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import { client } from '@/shared/lib/client';
import { openNewChannel } from '@/shared/lib/openServer';
import { CreateChannelModal } from './CreateChannelModal';

interface NewChannelModalProps extends ModalRenderProps, Omit<NewChannelOptions, 'guild' | 'onCreated'> {
  guild: Guild;
}

/** `CreateChannelModal` for a server the user is in. It finds more members while they search. */
export const NewChannelModal = ({ guild, ...props }: NewChannelModalProps) => {
  const members = useGuildPeople(guild.id);
  const roles = useMemo(() => Object.values(guild.roles).toSorted((a, b) => b.position - a.position), [guild.roles]);

  return (
    <CreateChannelModal
      {...props}
      guild={guild}
      roles={roles}
      members={members}
      onSearchMembers={(query) => client.guilds.searchMembers(guild.id, query)}
      onCreated={({ id, type }) => {
        if (isTextLike(type)) {
          void openNewChannel(guild.id, id);
        }
      }}
    />
  );
};
