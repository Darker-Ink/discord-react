import type { CallUser, Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useGuestNames } from '@/features/call/hooks/useGuestNames';
import { describePeople } from '@/features/call/lib/describePeople';
import { CallLobby } from './CallLobby';

interface EmptyCallProps {
  channel: Channel;
  people: CallUser[];
}

/** A voice channel before the user joins it. */
export const EmptyCall = ({ channel, people }: EmptyCallProps) => {
  const getGuestName = useGuestNames(channel.guild_id);

  return (
    <CallLobby
      channel={channel}
      people={people}
      description={describePeople(people.map((person) => getGuestName(person.userId, person.name)))}
      descriptionVariant="body-sm/normal"
      nameVariant="heading-xxl/semibold"
      joinText={intl.string(t.JOIN_VOICE)}
    />
  );
};
