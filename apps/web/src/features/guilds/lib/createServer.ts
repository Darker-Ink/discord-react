import { intl, t } from '@discord-react/intl';
import { createInviteKey } from '@discord-react/core';
import type { APIInvite } from 'discord-api-types/v10';
import { UserError } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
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

const fetchInvite = async (text: string, { code, eventId }: ReturnType<typeof parseInvite>) => {
  try {
    return await request<APIInvite>('GET', `/invites/${encodeURIComponent(code)}`, {
      query: {
        inputValue: text,
        with_counts: true,
        with_expiration: true,
        with_permissions: true,
        guild_scheduled_event_id: eventId,
      },
    });
  } catch {
    return null;
  }
};

/** Joins the server of an invite link or code. */
export const joinServer = async (text: string) => {
  if (!text) {
    throw new UserError(intl.string(t.INVALID_INVITE_LINK_ERROR));
  }

  const target = parseInvite(text);
  const invite = await fetchInvite(text, target);

  if (!invite?.channel) {
    throw new UserError(intl.string(t.INSTANT_INVITE_EXPIRED));
  }

  return client.invites.accept(createInviteKey({ ...target, code: invite.code }), 'Join Guild');
};
