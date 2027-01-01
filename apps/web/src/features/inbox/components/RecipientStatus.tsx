import type { Channel } from '@discord/core';
import { ActivityStatus, getPresenceStatus, StatusTypes, type APIResolvedChannel } from 'discord-mana';
import { usePresence } from '@/shared/hooks/usePresence';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { useVoicePresence } from '@/shared/hooks/useVoicePresence';

/** What the other one in a DM is doing, if anything. */
export const RecipientStatus = ({ channel }: { channel: Channel }) => {
  const [user] = useRecipients(channel);
  const presence = usePresence(user?.id ?? '');
  const { voiceChannel, applicationStream } = useVoicePresence(user?.id ?? '');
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
      voiceChannel={voiceChannel as APIResolvedChannel | undefined}
    />
  );
};
