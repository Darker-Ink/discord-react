import { getJoinProblem, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const PROBLEMS = { full: t.UNABLE_TO_JOIN_CHANNEL_FULL_MODAL_HEADER, 'no-permission': t.STREAM_NO_PERMISSION_CTA };

/** What the button to watch someone's screen says, and whether it does anything. */
export const useWatchAction = (channel: Channel, ownerId: string, streamKey: string) => {
  const isOwn = useClientStore('ownVoice', ({ userId }) => userId === ownerId);
  const isWatching = useClientStore('streams', ({ streams }) => (streams[streamKey]?.state ?? 'ended') !== 'ended');

  // Read again when someone joins or leaves.
  useClientStore('voiceStates', ({ voiceStates }) => voiceStates[channel.guild_id ?? '']);

  const problem = getJoinProblem(client.stores, client.permissions, channel);

  const getLabel = () => {
    if (isOwn) {
      return t.WATCH_STREAM_STREAMING;
    }

    if (isWatching) {
      return t.WATCH_STREAM_WATCHING;
    }

    return problem ? PROBLEMS[problem] : t.WATCH_STREAM;
  };

  return { label: intl.string(getLabel()), canWatch: problem === null, isActive: isOwn || isWatching };
};
