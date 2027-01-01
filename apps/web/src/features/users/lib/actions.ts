import type { RelationshipOptions } from '@discord/core';
import type { APIInvite } from 'discord-api-types/v10';
import { AccessibilityAnnouncer, showToast } from 'discord-mana';
import { sendInviteToUser } from '@/features/invites/lib/actions';
import { client } from '@/shared/lib/client';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { request } from '@/shared/lib/request';
import { intl, t } from '@discord/i18n';

const showSuccess = (text: string) => showToast({ text, variant: 'success' });

const showFailure = () => {
  showToast({ text: intl.string(t.SELF_REMEDIATION_ERROR_GENERIC_TOAST), variant: 'critical' });
};

/** The user's own is `@me`, which doesn't need the permission to change others. */
export const changeNickname = (guildId: string, userId: string, nick: string) => {
  return client.moderation.updateMember(guildId, userId, { nick });
};

export const changeFriendNickname = (userId: string, nickname: string | null) => {
  return client.relationships.setNickname(userId, nickname);
};

/** Nobody waits for it, so what goes wrong is told in a toast. */
export const removeFriend = (userId: string) => client.relationships.remove(userId).catch(showFailure);

/** Turns down a friend request, or takes back the user's own. */
export const declineRequest = async (userId: string, options?: RelationshipOptions) => {
  try {
    await client.relationships.remove(userId, options);
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_FRIEND_CANCEL_REQUEST));
  } catch {
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_GENERIC_FAIL));
    showFailure();
  }
};

/** Throws when it doesn't work, so that the caller can explain why. */
export const blockUser = async (user: Person) => {
  await client.relationships.block(user.id);
  showSuccess(intl.formatToPlainString(t.BLOCKED_USER_SUCCESS_TOAST, { username: getDisplayName(user) }));
};

export const unblockUser = async (user: Person) => {
  try {
    await client.relationships.remove(user.id);
    showSuccess(intl.formatToPlainString(t.UNBLOCKED_USER_SUCCESS_TOAST, { username: getDisplayName(user) }));
  } catch {
    showFailure();
  }
};

/** Whether it worked. */
export const ignoreUser = async (user: Person) => {
  try {
    await client.relationships.ignore(user.id);
    showSuccess(intl.formatToPlainString(t.IGNORED_USER_SUCCESS_TOAST, { username: getDisplayName(user) }));

    return true;
  } catch {
    showFailure();

    return false;
  }
};

/** Whether it worked. */
export const unignoreUser = async (user: Person) => {
  try {
    await client.relationships.unignore(user.id);
    showSuccess(intl.formatToPlainString(t.UNIGNORED_USER_SUCCESS_TOAST, { username: getDisplayName(user) }));

    return true;
  } catch {
    showFailure();

    return false;
  }
};

/** Doesn't ask first anymore. */
export const alwaysShowIgnoredProfiles = () => client.settings.set('ignoreProfileSpeedbumpDisabled', true);

/** Sends them an invite that works once. */
export const inviteToServer = async (userId: string, channelId: string) => {
  const invite = await request<APIInvite>('POST', `/channels/${channelId}/invites`, {
    body: { max_uses: 1, unique: true },
  });

  await sendInviteToUser(userId, `https://discord.gg/${invite.code}`);
};
