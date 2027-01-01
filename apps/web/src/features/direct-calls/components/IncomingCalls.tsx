import { useTransition } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { IncomingCall } from './IncomingCall';

/** A window for each call that comes in. The DM that's open shows its own. */
export const IncomingCalls = () => {
  const { channelId: openId } = useCurrentRoute();
  const channelIds = useClientStore('incomingCalls', (state) => state.channelIds);
  const channels = useClientStore('channels', (state) => state.channels);
  const calls = channelIds.filter((id) => id !== openId).flatMap((id) => channels[id] ?? []);

  const transition = useTransition(calls, {
    keys: ({ id }: (typeof calls)[number]) => id,
    from: { opacity: 0, scale: 0.7 },
    enter: { opacity: 1, scale: 1 },
    leave: { opacity: 0, scale: 0.7 },
    config: { tension: 500, friction: 18, clamp: true },
  });

  return transition((motion, channel, _state, index) => (
    <IncomingCall channel={channel} index={index} motion={motion} />
  ));
};
