import { ChannelType, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether only the people in the call can hear it, not Discord either. Stages never are. */
export const useIsEncrypted = ({ type }: Channel) => {
  return (
    useClientStore('rtcConnections', ({ voice }) => (voice?.encryption?.version ?? 0) > 0) &&
    type !== ChannelType.GuildStageVoice
  );
};
