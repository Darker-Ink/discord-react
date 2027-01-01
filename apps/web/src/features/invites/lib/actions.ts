import { InviteTargetType, RESTJSONErrorCodes } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import { UserError } from '@/features/modals';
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
      return { targetType: InviteTargetType.Stream, targetUserId: target.userId };

    case 'activity':
      return { targetType: InviteTargetType.EmbeddedApplication, targetApplicationId: target.application.id };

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
    return await client.invites.create(channelId, {
      code,
      maxAge: settings.maxAge,
      maxUses: settings.maxUses,
      isTemporary: settings.isTemporary,
      flags: settings.skipsApplication ? APPLICATION_BYPASS : 0,
      roleIds: settings.roleIds,
      ...describeTarget(target),
    });
  } catch (error) {
    throw toInviteError(error);
  }
};

export const sendInvite = async (channelId: string, url: string) => {
  const { error } = await client.messages.send(channelId, { content: url });

  if (error) {
    throw new UserError("The invite couldn't be sent.");
  }
};

export const sendInviteToUser = async (userId: string, url: string) => {
  await sendInvite(await client.privateChannels.open(userId), url);
};
