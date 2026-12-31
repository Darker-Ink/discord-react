import type { APIGuild, APIInvite } from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';
import { toInviteError } from './inviteErrors';
import type { ServerTemplate } from './serverTemplates';

interface NewServer {
  name: string;

  /** A data URI. */
  icon: string | null;

  template: ServerTemplate;
}

export const createServer = ({ name, icon, template }: NewServer) => {
  return request<APIGuild | undefined>('POST', '/guilds', {
    body: {
      name,
      icon,
      channels: template.channels,
      roles: template.roles,
      system_channel_id: template.systemChannelId,
      guild_template_code: template.code,
    },
  });
};

export const acceptInvite = async (code: string) => {
  try {
    return await request<APIInvite | undefined>('POST', `/invites/${code}`, { body: {} });
  } catch (error) {
    throw toInviteError(error);
  }
};
