import { ChannelType, getJoinProblem, isBlocked, isBlockedOrIgnored, type Channel } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { channelModals } from '@/features/channels';
import { openStageFull } from '@/features/stages';
import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';
import { getNearestPath } from '@/shared/lib/routes';
import { findSpaceGate } from '@/shared/lib/spaceGate';
import { acceptBlocked, shouldWarnAbout } from './blockedWarnings';

const openChannel = ({ guild_id: guildId, id }: Channel) => navigate(getNearestPath(guildId, id));

/** The people in a channel that the user would rather not meet. */
const getUnwanted = ({ id, guild_id: guildId = '' }: Channel) => {
  const relationships = client.stores.relationships.getState();
  const participants = client.stores.voiceParticipants.getState().participants[guildId]?.[id] ?? [];

  const unwanted = participants
    .map(({ state }) => state.user_id)
    .filter((userId) => isBlockedOrIgnored(relationships, userId));

  return {
    blockedIds: unwanted.filter((userId) => isBlocked(relationships, userId)),
    ignoredIds: unwanted.filter((userId) => !isBlocked(relationships, userId)),
  };
};

/** Resolves to whether the user still wants to. */
const askAboutUnwanted = async (channel: Channel) => {
  const { blockedIds, ignoredIds } = getUnwanted(channel);
  const userIds = [...blockedIds, ...ignoredIds];

  if (userIds.length === 0 || !shouldWarnAbout(userIds)) {
    return true;
  }

  const isAccepted = await new Promise<boolean>((resolve) => {
    void voiceModals.blockedPeople.open(
      { channel, blockedIds, ignoredIds, onJoin: () => resolve(true) },
      { onCloseCallback: () => resolve(false) },
    );
  });

  if (isAccepted) {
    acceptBlocked(userIds);
  }

  return isAccepted;
};

/** Nobody is asked when they only wait in the channel for people who are away. */
const isInOtherChannel = ({ id }: Channel) => {
  const { guildId, channelId } = client.stores.ownVoice.getState();
  const guild = client.stores.guilds.getState().guilds[guildId ?? ''];

  return channelId !== null && channelId !== id && guild?.afk_channel_id !== channelId;
};

const askAboutSwitch = async (channel: Channel) => {
  return (
    !isInOtherChannel(channel) ||
    new Promise<boolean>((resolve) => {
      void voiceModals.switchChannel.open(
        { channel, onConfirm: () => resolve(true) },
        { onCloseCallback: () => resolve(false) },
      );
    })
  );
};

/** Puts the user in a server's voice channel, or says why it doesn't work. Resolves to whether they're in now. */
const connect = (channel: Channel) => {
  // What's in front of the channel has to be answered there first.
  if (findSpaceGate(channel)) {
    openChannel(channel);

    return false;
  }

  const problem = getJoinProblem(client.stores, client.permissions, channel);

  if (problem === 'full' && !(channel.type === ChannelType.GuildStageVoice && openStageFull(channel))) {
    void channelModals.voiceChannelFull.open();
  }

  if (problem === null) {
    client.voice.join(channel.guild_id ?? null, channel.id);
  }

  return problem === null;
};

/** Joins a server's voice or stage channel, after asking what has to be asked. Resolves to whether that happened. */
export const joinVoice = async (channel: Channel) => {
  if (client.stores.ownVoice.getState().channelId === channel.id) {
    return true;
  }

  if (!client.voice.isSupported) {
    void voiceModals.voiceUnsupported.open();

    return false;
  }

  return (await askAboutUnwanted(channel)) && (await askAboutSwitch(channel)) && connect(channel);
};

interface ClickOptions {
  /** The channel that's open now. */
  openChannelId: string | null;

  hasMentions: boolean;
}

/**
 * What a click in the channel list does. The first one only joins, so the user can go on reading somewhere else. Stages
 * are opened right away.
 */
export const clickVoiceChannel = async (channel: Channel, { openChannelId, hasMentions }: ClickOptions) => {
  const { channelId } = client.stores.ownVoice.getState();

  const opens =
    channel.type === ChannelType.GuildStageVoice ||
    channelId === channel.id ||
    hasMentions ||
    (channelId !== null && channelId === openChannelId);

  const isJoined = await joinVoice(channel);

  if (isJoined && opens) {
    openChannel(channel);
  }
};

/** Opens the screen that someone shares in a server's voice channel, and joins them for it. */
export const watchStream = async (channel: Channel, ownerId: string) => {
  const isOwn = ownerId === client.stores.ownVoice.getState().userId;

  if (isOwn || (await joinVoice(channel))) {
    client.streams.watch({ guildId: channel.guild_id ?? null, channelId: channel.id, ownerId });
  }
};
