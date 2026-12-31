import { request } from '@/shared/lib/request';

export const leaveGuild = (guildId: string) => {
  return request('DELETE', `/users/@me/guilds/${guildId}`, { body: { lurking: false } });
};
