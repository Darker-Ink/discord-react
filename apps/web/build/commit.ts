import { execFileSync } from 'node:child_process';

const SHORT_LENGTH = 7;

/** The commit that's built, for the version at the bottom of the settings. Empty outside of a repository. */
export const getCommit = () => {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).slice(
      0,
      SHORT_LENGTH,
    );
  } catch {
    return '';
  }
};
