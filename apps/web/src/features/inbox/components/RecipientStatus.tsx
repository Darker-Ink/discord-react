import type { Channel } from '@discord/core';
import { ActivityStatus, getPresenceStatus, StatusTypes } from 'discord-mana';
import { useListedActivity } from '@/shared/hooks/useListedActivity';
import { useRecipients } from '@/shared/hooks/useRecipients';

/** What the other one in a DM is doing, if anything. */
export const RecipientStatus = ({ channel }: { channel: Channel }) => {
  const [user] = useRecipients(channel);
  const { presence, voiceChannel, applicationStream } = useListedActivity(user?.id ?? '');
  const activities = presence?.activities ?? [];
  const isOffline = getPresenceStatus(presence).status === StatusTypes.OFFLINE;

  if (!user || isOffline || (activities.length === 0 && !voiceChannel)) {
    return null;
  }

  return (
    <ActivityStatus
      user={user}
      activities={activities}
      applicationStream={applicationStream}
      voiceChannel={voiceChannel}
    />
  );
};
