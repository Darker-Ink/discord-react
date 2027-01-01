import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
import { getDisplayName, type Person } from '@/shared/lib/names';

const showFailure = () => {
  showToast({ text: 'Something went wrong! Please try again later.', variant: 'critical' });
};

export const changeNickname = (guildId: string, userId: string, nick: string) => {
  return request('PATCH', `/guilds/${guildId}/members/${userId}`, { body: { nick } });
};

export const changeFriendNickname = (userId: string, nickname: string | null) => {
  return client.relationships.setNickname(userId, nickname);
};

export const removeFriend = (userId: string) => client.relationships.remove(userId);

/** Accepts a request from someone who has nothing in common with you, which Discord wants confirmed. */
export const acceptStranger = (userId: string) => {
  return client.relationships.add(userId, { confirmStranger: true });
};

export const blockUser = async (user: Person) => {
  await client.relationships.block(user.id);
  showToast({ text: `${getDisplayName(user)} blocked`, variant: 'success' });
};

export const ignoreUser = async (user: Person) => {
  await client.relationships.ignore(user.id);
  showToast({ text: `${getDisplayName(user)} ignored`, variant: 'success' });
};

export const unblockUser = async (user: Person) => {
  try {
    await client.relationships.remove(user.id);
    showToast({ text: `${getDisplayName(user)} unblocked`, variant: 'success' });
  } catch {
    showFailure();
  }
};

export const unignoreUser = async (user: Person) => {
  try {
    await client.relationships.unignore(user.id);
    showToast({ text: `${getDisplayName(user)} unignored`, variant: 'success' });
  } catch {
    showFailure();
  }
};
