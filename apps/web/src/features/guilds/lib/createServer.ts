import { client } from '@/shared/lib/client';
import { toInviteError } from './inviteErrors';
import type { ServerTemplate } from './serverTemplates';

interface NewServer {
  name: string;

  /** A data URI. */
  icon: string | null;

  template: ServerTemplate;
}

export const createServer = ({ name, icon, template }: NewServer) => {
  return client.guilds.create({
    name,
    icon,
    channels: template.channels,
    roles: template.roles,
    system_channel_id: template.systemChannelId,
    guild_template_code: template.code,
  });
};

export const acceptInvite = async (code: string) => {
  try {
    return await client.invites.accept(code, 'Join Guild');
  } catch (error) {
    throw toInviteError(error);
  }
};
