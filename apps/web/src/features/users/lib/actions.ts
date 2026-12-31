import { RelationshipTypes, showToast } from 'discord-mana';
import { request } from '@/shared/lib/request';
import { getDisplayName, type Person } from '@/shared/lib/names';

const showFailure = () => {
  showToast({ text: 'Something went wrong! Please try again later.', variant: 'critical' });
};

export const changeNickname = (guildId: string, userId: string, nick: string) => {
  return request('PATCH', `/guilds/${guildId}/members/${userId}`, { body: { nick } });
};

export const changeFriendNickname = (userId: string, nickname: string | null) => {
  return request('PATCH', `/users/@me/relationships/${userId}`, { body: { nickname } });
};

export const removeFriend = (userId: string) => request('DELETE', `/users/@me/relationships/${userId}`);

/** Accepts a request from someone who has nothing in common with you, which Discord wants confirmed. */
export const acceptStranger = (userId: string) => {
  return request('PUT', `/users/@me/relationships/${userId}`, { body: { confirm_stranger_request: true } });
};

export const blockUser = async (user: Person) => {
  await request('PUT', `/users/@me/relationships/${user.id}`, { body: { type: RelationshipTypes.BLOCKED } });
  showToast({ text: `${getDisplayName(user)} blocked`, variant: 'success' });
};

export const ignoreUser = async (user: Person) => {
  await request('PUT', `/users/@me/relationships/${user.id}/ignore`);
  showToast({ text: `${getDisplayName(user)} ignored`, variant: 'success' });
};

export const unblockUser = async (user: Person) => {
  try {
    await request('DELETE', `/users/@me/relationships/${user.id}`);
    showToast({ text: `${getDisplayName(user)} unblocked`, variant: 'success' });
  } catch {
    showFailure();
  }
};

export const unignoreUser = async (user: Person) => {
  try {
    await request('DELETE', `/users/@me/relationships/${user.id}/ignore`);
    showToast({ text: `${getDisplayName(user)} unignored`, variant: 'success' });
  } catch {
    showFailure();
  }
};
