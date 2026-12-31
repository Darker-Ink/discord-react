import { InviteTargetType, RESTJSONErrorCodes, type APIExtendedInvite, type APIMessage } from 'discord-api-types/v10';
import { createConversation } from '@/features/dms/lib/actions';
import { UserError } from '@/features/modals';
import { request } from '@/shared/lib/request';
import type { InviteTarget } from './inviteText';
import { APPLICATION_BYPASS, type InviteSettings } from './inviteSettings';

const toInviteError = (error: unknown) => {
  const hasTooMany =
    error instanceof Object && 'code' in error && error.code === RESTJSONErrorCodes.MaximumNumberOfInvitesReached;

  return new UserError(
    hasTooMany
      ? 'The maximum number of server invites have been generated. Admins can manage the list of invitations.'
      : "Seems like something's gone wrong. Sorry about that.",
  );
};

const describeTarget = (target: InviteTarget | undefined) => {
  switch (target?.type) {
    case 'stream':
      return { target_type: InviteTargetType.Stream, target_user_id: target.userId };

    case 'activity':
      return { target_type: InviteTargetType.EmbeddedApplication, target_application_id: target.application.id };

    default:
      return {};
  }
};

interface NewInvite {
  channelId: string;
  settings: InviteSettings;
  target?: InviteTarget;

  /** Discord gives this one back when it still works. */
  code?: string;
}

export const createInvite = async ({ channelId, settings, target, code }: NewInvite) => {
  try {
    return await request<APIExtendedInvite | undefined>('POST', `/channels/${channelId}/invites`, {
      body: {
        validate: code ?? null,
        max_age: settings.maxAge,
        max_uses: settings.maxUses,
        temporary: settings.isTemporary,
        flags: settings.skipsApplication ? APPLICATION_BYPASS : 0,
        ...(settings.roleIds.length > 0 && { role_ids: settings.roleIds }),
        ...describeTarget(target),
      },
    });
  } catch (error) {
    throw toInviteError(error);
  }
};

export const sendInvite = (channelId: string, url: string) => {
  return request<APIMessage>('POST', `/channels/${channelId}/messages`, { body: { content: url, tts: false } });
};

export const sendInviteToUser = async (userId: string, url: string) => {
  const conversation = await createConversation([userId]);

  await sendInvite(conversation?.id, url);
};

export const fetchInvites = async (channelId: string) => {
  return (await request<APIExtendedInvite[] | undefined>('GET', `/channels/${channelId}/invites`)) ?? [];
};

export const revokeInvite = (code: string) => request('DELETE', `/invites/${code}`);

/** Only the owner of a group can do these two. */
export const transferGroup = (channelId: string, userId: string) => {
  return request('PATCH', `/channels/${channelId}`, { body: { owner: userId } });
};

export const removeFromGroup = (channelId: string, userId: string) => {
  return request('DELETE', `/channels/${channelId}/recipients/${userId}`);
};
