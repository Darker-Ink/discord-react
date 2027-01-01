import { ME, Permissions, type Channel, type VoiceState } from '@discord/core';
import type { ApplicationStream } from 'discord-mana';
import { useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useClientStore } from './useClientStore';

type VoiceStates = Record<string, Record<string, VoiceState>>;

const isVisible = (channel: Channel) => {
  return !channel.guild_id || client.permissions.getChannel(channel.id) & Permissions.ViewChannel;
};

/** Servers come before calls. */
const findVoiceState = (voiceStates: VoiceStates, userId: string, guildId?: string | null) => {
  if (guildId) {
    return voiceStates[guildId]?.[userId];
  }

  const inServer = Object.keys(voiceStates).find((key) => key !== ME && voiceStates[key]?.[userId]);

  return voiceStates[inServer ?? ME]?.[userId];
};

/** The voice channel or call that someone is in and the screen they share there, for the line under their name.
 * Only when the user may know about it, and only in the server if there is one. */
export const useVoicePresence = (userId: string, guildId?: string | null) => {
  const state = useClientStore('voiceStates', ({ voiceStates }) => findVoiceState(voiceStates, userId, guildId));
  const channelId = state?.channel_id;
  const stateGuildId = state?.guild_id;
  const isSharing = Boolean(state?.self_stream);

  const channel = useClientStore('channels', ({ channels }) => channels[channelId ?? '']);
  const voiceChannel = channel && isVisible(channel) ? channel : undefined;
  const isShareVisible = isSharing && voiceChannel !== undefined;

  const applicationStream = useMemo((): ApplicationStream | null => {
    if (!isShareVisible || !channelId) {
      return null;
    }

    return { guildId: stateGuildId, channelId, ownerId: userId };
  }, [isShareVisible, channelId, stateGuildId, userId]);

  return { voiceChannel, applicationStream };
};
