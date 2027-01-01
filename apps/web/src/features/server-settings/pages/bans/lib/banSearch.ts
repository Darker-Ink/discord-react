import type { APIBan } from 'discord-api-types/v10';

export type Ban = APIBan;

const USER_ID = /^\d{17,20}$/;

/** People search for one name, or for ids with commas between them. */
export const parseBanSearch = (query: string) => {
  const parts = query.split(',').map((part) => part.trim());

  return {
    name: parts.find((part) => !USER_ID.test(part)) ?? '',
    userIds: parts.filter((part) => USER_ID.test(part)),
  };
};

export const findBans = (bans: Ban[], query: string) => {
  if (!query.trim()) {
    return bans;
  }

  const { name, userIds } = parseBanSearch(query);
  const search = name.toLowerCase();

  return bans.filter(({ user }) => {
    const names = [user.username, user.global_name ?? ''];

    return userIds.includes(user.id) || (search && names.some((text) => text.toLowerCase().includes(search)));
  });
};
