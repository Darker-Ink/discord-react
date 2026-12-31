import type { RemoteAuthUser } from './types';

/** `id:discriminator:avatar:username`, with a 0 for no avatar. */
export const parseUser = (text: string): RemoteAuthUser => {
  const [id, discriminator, avatar, ...username] = text.split(':');

  return { id, discriminator, avatar: avatar === '0' ? null : avatar, username: username.join(':') };
};
