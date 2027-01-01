import type { PackageProgress } from '@desktop/downloads/runPackages';

export type SplashState =
  | { status: 'checking' | 'starting' }
  | { status: 'updating'; progress: PackageProgress }

  /** It tries again after this long. */
  | { status: 'failed'; seconds: number };

const getUpdateText = ({ downloads, installs }: PackageProgress) => {
  const isDownloading = downloads.percent < 100;
  const { current, total } = isDownloading ? downloads : installs;

  // The page with the user's language isn't there yet, so these are only in English, like in Discord's app.
  if (isDownloading) {
    return current === 0 ? 'Downloading updates…' : `Downloading update ${current} of ${total}…`;
  }

  return current === 0 ? 'Installing updates…' : `Installing update ${current} of ${total}…`;
};

export const getStatusText = (state: SplashState) => {
  switch (state.status) {
    case 'updating':
      return getUpdateText(state.progress);

    case 'failed':
      return `Update failed — retrying in ${state.seconds} sec…`;

    case 'starting':
      return 'Starting…';

    case 'checking':
      return 'Checking for updates…';
  }
};
