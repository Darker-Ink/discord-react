import type { Channel } from '@discord-react/core';
import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';

export const openPost = (forum: Channel, postId: string) => navigate(getChannelPath(forum.guild_id, postId));
