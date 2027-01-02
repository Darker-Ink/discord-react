import type { Channel } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { getNearestPath } from '@/shared/lib/routes';

/** Opens a voice channel with its messages, without joining it. */
export const openVoiceChat = ({ guild_id: guildId, id }: Channel) => navigate(getNearestPath(guildId, id));
