/** One that can be installed: the web part of a release, and the app around it. */
export interface Version {
  /** Goes up with each release. */
  release: number;

  /** Of the release, like `0.1.42`. */
  name: string;

  /** Of the app without its web part, like `0.1.40`. */
  host: string;
}

const toNumbers = (version: string) => version.split('.').map(Number);

/** Whether the first one is newer. */
export const isNewer = (version: string, other: string) => {
  const numbers = toNumbers(version);
  const others = toNumbers(other);
  const index = numbers.findIndex((number, at) => number !== (others[at] ?? 0));

  return index !== -1 && numbers[index]! > (others[index] ?? 0);
};
