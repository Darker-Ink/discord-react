import { getOverride, isMuted, isThread, isVocal } from '@discord/core';
import { openEvents } from '@/features/events';
import { setCallChatOpen } from '@/features/call';
import { getChannelGroups } from '@/shared/lib/channelGroups';
import { client } from '@/shared/lib/client';
import { getOrderedGuildIds } from '@/shared/lib/orderedGuilds';
import { getChannelPath, getOpenChannelId, getOpenGuildId } from '@/shared/lib/routes';
import { shakeApp } from '@/shared/lib/shakeApp';
import { openPath } from './openPlace';

/** Something to stop at. `null` in the place of the server are the direct messages. */
interface Stop {
  guildId: string | null;

  /** Undefined for the events of the server. */
  channelId?: string;
}

interface StepOptions {
  /** Only what mentions the user. */
  isForMentions: boolean;
}

/** The channels of a server in the order of the list, with their threads under them. */
const getChannelIds = (guildId: string) => {
  const all = Object.values(client.stores.channels.getState().byGuild[guildId] ?? {});
  const threads = Map.groupBy(all.filter(isThread), ({ parent_id: parentId }) => parentId);

  return getChannelGroups(guildId).flatMap(({ channels }) =>
    channels.flatMap(({ id }) => [id, ...(threads.get(id) ?? []).map((thread) => thread.id)]),
  );
};

const getStops = (guildId: string | null): Stop[] => {
  const ids = guildId ? getChannelIds(guildId) : client.stores.privateChannels.getState().ids;
  const stops = ids.map((channelId) => ({ guildId, channelId }));

  return guildId ? [{ guildId }, ...stops] : stops;
};

const isPrivateUnread = (channelId: string) => {
  const { channels } = client.stores.channels.getState();
  const readState = client.stores.readStates.getState().readStates.get(channelId);
  const channel = channels[channelId];

  return channel !== undefined && client.unreads.getUnread(channel, readState).mentionCount > 0;
};

const isWanted = ({ guildId, channelId }: Stop, { isForMentions }: StepOptions) => {
  if (!guildId) {
    return channelId !== undefined && isPrivateUnread(channelId);
  }

  const unreads = client.stores.guildUnreads.getState().unreads[guildId];

  if (!channelId) {
    return !isForMentions && unreads?.hasUnreadEvents === true;
  }

  const { isUnread = false, mentionCount = 0 } = unreads?.channels[channelId] ?? {};
  const channel = client.stores.channels.getState().channels[channelId];

  if (mentionCount > 0 || isForMentions || !channel) {
    return mentionCount > 0;
  }

  // The user is never far from the call that they're in.
  if (isVocal(channel)) {
    return client.stores.ownVoice.getState().channelId === channelId;
  }

  const settings = client.stores.guildSettings.getState().settings[guildId];

  return isUnread && !isMuted(getOverride(settings, channelId));
};

const open = ({ guildId, channelId }: Stop) => {
  if (!channelId) {
    openPath(getChannelPath(guildId));
    openEvents(guildId ?? '');

    return;
  }

  const channel = client.stores.channels.getState().channels[channelId];

  // What's unread is next to the call.
  if (channel && isVocal(channel)) {
    setCallChatOpen(channelId, true);
  }

  openPath(getChannelPath(guildId, channelId));
};

const isLoud = (guildId: string | null) => {
  const settings = client.stores.guildSettings.getState().settings[guildId ?? ''];

  return guildId === null || guildId === getOpenGuildId() || !isMuted(settings);
};

/** Goes to the next channel with something new, in any server, and shakes the app when there's none. */
export const stepUnread = (step: 1 | -1, options: StepOptions) => {
  const openGuildId = getOpenGuildId() ?? null;
  const openChannelId = getOpenChannelId();

  const places = [null, ...getOrderedGuildIds()].filter((guildId) => options.isForMentions || isLoud(guildId));
  const stops = places.flatMap(getStops);
  const inPlace = stops.findIndex(({ guildId }) => guildId === openGuildId);
  const current = stops.findIndex(({ guildId, channelId }) => guildId === openGuildId && channelId === openChannelId);
  const start = current < 0 ? inPlace - (step > 0 ? 1 : 0) : current;

  // From the one that's open to the end, and then from the start.
  const order =
    step > 0
      ? [...stops.slice(start + 1), ...stops.slice(0, start + 1)]
      : [...stops.slice(start), ...stops.slice(0, start)].toReversed();

  const next = order.find((stop) => isWanted(stop, options));

  if (next) {
    open(next);
  } else {
    shakeApp();
  }
};
