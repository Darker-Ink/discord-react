import type { Member } from '@discord-react/core';

/** The time stays in the member after it's over. */
export const isTimedOut = ({ communication_disabled_until: until }: Member) => {
  return Boolean(until) && Date.parse(until!) > Date.now();
};
