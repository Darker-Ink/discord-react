import { intl, t } from '@discord-react/intl';
import { createInviteKey } from '@discord-react/core';
import { UserError } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { parseInvite } from './inviteCode';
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
    channels: template.createChannels(),
    roles: template.roles,
    system_channel_id: template.systemChannelId,
    guild_template_code: template.code,
  });
};

/** Joins the server of an invite link or code. */
export const joinServer = async (text: string) => {
  if (!text) {
    throw new UserError(intl.string(t.INVALID_INVITE_LINK_ERROR));
  }

  const target = parseInvite(text);
  const invite = await client.invites.lookUp(createInviteKey(target), text).catch(() => null);

  if (!invite?.channel) {
    throw new UserError(intl.string(t.INSTANT_INVITE_EXPIRED));
  }

  return client.invites.accept(createInviteKey({ ...target, code: invite.code }), 'Join Guild');
};
