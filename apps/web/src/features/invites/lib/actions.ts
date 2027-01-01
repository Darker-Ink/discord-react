import { InviteFlags } from '@discord/core';
import { InviteTargetType } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import type { InviteTarget } from './inviteText';
import { type InviteSettings } from './inviteSettings';

const describeTarget = (target: InviteTarget | undefined) => {
  switch (target?.type) {
    case 'stream':
      return { targetType: InviteTargetType.Stream, targetUserId: target.userId };

    case 'activity':
      return { targetType: InviteTargetType.EmbeddedApplication, targetApplicationId: target.application.id };

    default:
      return { targetType: null };
  }
};

interface NewInvite {
  channelId: string;
  settings: InviteSettings;
  target?: InviteTarget;

  /** Discord gives this one back when it still works. Null when there is none yet, and left out for a link that has to be new. */
  code?: string | null;
}

export const createInvite = ({ channelId, settings, target, code }: NewInvite) => {
  return client.invites.create(channelId, {
    code,
    maxAge: settings.maxAge,
    maxUses: settings.maxUses,
    isTemporary: settings.isTemporary,
    flags: settings.skipsApplication ? InviteFlags.SkipsApplication : 0,
    roleIds: settings.roleIds,
    ...describeTarget(target),
  });
};

export const sendInvite = async (channelId: string, url: string) => {
  const { error } = await client.messages.send(channelId, { content: url });

  if (error) {
    throw error.cause;
  }
};

export const sendInviteToUser = async (userId: string, url: string) => {
  await sendInvite(await client.privateChannels.open(userId), url);
};
