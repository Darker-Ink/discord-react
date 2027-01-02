import type { MediaKind } from './hiddenKinds';

/** What Discord found in a picture or video. */
export interface MediaScan {
  isSexual: boolean;
  isGraphic: boolean;

  /** Discord's version of the check. Missing when it wasn't checked yet. */
  version?: number | null;
}

/** What tells it in a file or an embed. */
export interface ScannedFile {
  flags?: number;
  content_scan_version?: number | null;
}

interface SizedMedia {
  width?: number | null;
  height?: number | null;
}

export interface ScannedEmbed extends ScannedFile {
  video?: SizedMedia | null;
  thumbnail?: SizedMedia | null;
  image?: SizedMedia | null;
}

/** The same in the media of a component. */
export interface ScannedComponentMedia {
  content_scan_metadata?: { version?: number; flags: number } | null;
}

export type HiddenReason = MediaKind | 'unchecked';

const FileFlags = { Sexual: 1 << 4, Graphic: 1 << 6 };
const ComponentFlags = { Sexual: 1 << 0, Graphic: 1 << 1 };

/** Discord won't check it, so it's shown. */
const NEVER_CHECKED = -1;

export const readFileScan = ({ flags = 0, content_scan_version: version }: ScannedFile): MediaScan => ({
  isSexual: (flags & FileFlags.Sexual) !== 0,
  isGraphic: (flags & FileFlags.Graphic) !== 0,
  version,
});

const isEmpty = (media: SizedMedia | null | undefined) => media?.width === 0 && media.height === 0;

export const readEmbedScan = (embed: ScannedEmbed): MediaScan => {
  const scan = readFileScan(embed);

  return [embed.video, embed.thumbnail, embed.image].some(isEmpty) ? { ...scan, version: NEVER_CHECKED } : scan;
};

export const readComponentScan = ({ content_scan_metadata: metadata }: ScannedComponentMedia): MediaScan => ({
  isSexual: ((metadata?.flags ?? 0) & ComponentFlags.Sexual) !== 0,
  isGraphic: ((metadata?.flags ?? 0) & ComponentFlags.Graphic) !== 0,
  version: metadata?.version,
});

/** Old checks didn't look for graphic media, so there an old version is as good as none. */
const isUnchecked = ({ version }: MediaScan, kinds: MediaKind[], currentVersion: number) => {
  if (version === undefined || version === null) {
    return true;
  }

  return version !== NEVER_CHECKED && kinds.includes('graphic') && version < currentVersion;
};

/**
 * Why media is hidden from the user, or null when it's shown. `kinds` is what they don't want to see where it was sent.
 * Without `currentVersion` nothing is hidden only because it wasn't checked.
 */
export const getHiddenReason = (
  scan: MediaScan,
  kinds: MediaKind[],
  currentVersion: number | null,
): HiddenReason | null => {
  if (scan.isSexual && kinds.includes('sexual')) {
    return 'sexual';
  }

  if (scan.isGraphic && kinds.includes('graphic')) {
    return 'graphic';
  }

  return kinds.length > 0 && currentVersion !== null && isUnchecked(scan, kinds, currentVersion) ? 'unchecked' : null;
};
