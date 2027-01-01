import { getSortedRoles, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { TextLockIcon, VoiceLockIcon, type ModalRenderProps } from 'discord-mana';
import { useMemo } from 'react';
import {
  addToOverwrite,
  allowOverwrite,
  findOverwrite,
  getAccessPermissions,
} from '@/features/channels/lib/permissions';
import { createAudience, type MemberOrRole } from '@/shared/components/AudienceModal';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import { isVocal } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';
import { AudienceForm } from './AudienceForm';

interface AddMembersModalProps extends ModalRenderProps {
  channel: Channel;
  guild: Guild;
}

/** Lets more people see a private channel. Who can already isn't listed. */
export const AddMembersModal = ({ channel, guild, ...props }: AddMembersModalProps) => {
  const people = useGuildPeople(guild.id);
  const access = getAccessPermissions(channel.type);

  const audience = useMemo(() => {
    const hasNoAccess = ({ id }: { id: string }) => {
      return (BigInt(findOverwrite(channel, id)?.allow ?? 0) & access) !== access;
    };

    return createAudience({
      guild,
      roles: getSortedRoles(guild).filter((role) => role.id === guild.id || hasNoAccess(role)),
      members: people.filter(hasNoAccess),
    });
  }, [guild, people, channel, access]);

  /** From the last one to the first, like Discord. */
  const add = async (selected: MemberOrRole[]) => {
    for (const { id, type } of selected.toReversed()) {
      const overwrite = allowOverwrite(id, type, access);

      await client.channels.setOverwrite(channel.id, addToOverwrite(overwrite, findOverwrite(channel, id)));
    }
  };

  return (
    <AudienceForm
      {...props}
      channel={channel}
      icon={isVocal(channel.type) ? VoiceLockIcon : TextLockIcon}
      audience={audience}
      submitText={intl.string(t.DONE)}
      onSubmit={add}
      onSearchMembers={(query) => client.members.find([guild.id], query)}
    />
  );
};
