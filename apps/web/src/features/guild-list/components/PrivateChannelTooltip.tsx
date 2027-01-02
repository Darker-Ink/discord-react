import { isBlockedOrIgnored, ME } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { TooltipPeople } from './TooltipPeople';

interface PrivateChannelTooltipProps {
  channelId: string;
  name: string;
}

/** The name of a DM or group, and who is in its call. */
export const PrivateChannelTooltip = ({ channelId, name }: PrivateChannelTooltipProps) => {
  const states = useClientStore('voiceStates', ({ voiceStates }) =>
    Object.values(voiceStates[ME] ?? {}).filter(({ channel_id, user_id }) => {
      return channel_id === channelId && !isBlockedOrIgnored(client.stores.relationships.getState(), user_id);
    }),
  );

  const getIds = (isStreaming: boolean) =>
    states.filter((state) => Boolean(state.self_stream) === isStreaming).map((state) => state.user_id);

  return (
    <>
      {name}
      <TooltipPeople voiceIds={getIds(false)} streamIds={getIds(true)} />
    </>
  );
};
