import { client } from '@/shared/lib/client';

const KEY = 'discord-react:too-young';

/** Discord's own client doesn't let someone try again with another birthday either, until it's closed. */
export const isTooYoung = () => sessionStorage.getItem(KEY) !== null;

export const rememberTooYoung = () => sessionStorage.setItem(KEY, 'true');

client.subscribe('LOGIN', () => sessionStorage.removeItem(KEY));
