import type { OnBytes } from './downloadFile';

/** Something that's downloaded and installed as one. */
export interface Package {
  /** In bytes, as it's downloaded. */
  size: number;

  download: (onBytes: OnBytes) => Promise<void>;
  install: () => Promise<void>;

  /** The app works without it, so it doesn't matter when it fails. */
  isOptional?: boolean;
}

export interface Phase {
  /** The one that's next, from 1. 0 before the first. */
  current: number;

  total: number;

  /** In percent, of all of them together. */
  percent: number;
}

export interface PackageProgress {
  downloads: Phase;
  installs: Phase;
}

/** Downloads and installs one after the other. */
export const runPackages = async (packages: Package[], onProgress: (progress: PackageProgress) => void) => {
  const total = packages.length;
  const size = packages.reduce((sum, item) => sum + item.size, 0);

  let downloadedBytes = 0;
  let installedBytes = 0;
  let downloads = 0;
  let installs = 0;

  const report = () => {
    onProgress({
      downloads: { current: downloads, total, percent: (downloadedBytes / size) * 100 },
      installs: { current: installs, total, percent: (installedBytes / size) * 100 },
    });
  };

  const run = async (item: Package) => {
    downloads += 1;
    report();

    await item.download((bytes) => {
      downloadedBytes += bytes;
      report();
    });

    installs += 1;
    report();

    await item.install();
    installedBytes += item.size;
    report();
  };

  for (const item of packages) {
    try {
      await run(item);
    } catch (error) {
      if (!item.isOptional) {
        throw error;
      }

      console.error("Can't install it, but the app works without", error);
    }
  }
};
