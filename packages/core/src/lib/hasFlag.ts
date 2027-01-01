/** For numbers that have several switches in them, like `user.flags`. */
export const hasFlag = (flags: number | null | undefined, flag: number) => ((flags ?? 0) & flag) !== 0;
