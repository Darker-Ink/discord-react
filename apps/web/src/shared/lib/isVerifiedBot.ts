import { UserFlags, type APIUser } from 'discord-api-types/v10';

/** Discord checked who made it. */
export const isVerifiedBot = ({ public_flags: flags = 0 }: Pick<APIUser, 'public_flags'>) => {
  return (flags & UserFlags.VerifiedBot) !== 0;
};
