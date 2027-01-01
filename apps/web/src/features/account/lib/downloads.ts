import { t, type PlainMessage } from '@discord/i18n';

export type PlatformId = 'mac' | 'windows' | 'linux' | 'quest' | 'ios' | 'android';

export interface Platform {
  id: PlatformId;
  name: PlainMessage;

  /** More than one opens a menu. */
  downloads: { name: PlainMessage; url: string }[];
}

const getDesktopUrl = (platform: string, format?: string) => {
  return `https://discord.com/api/download?${new URLSearchParams({ platform, ...(format && { format }) })}`;
};

const single = (url: string) => [{ name: t.DOWNLOAD, url }];

export const desktopPlatforms: Platform[] = [
  { id: 'mac', name: t.PLATFORM_MACOS, downloads: single(getDesktopUrl('osx')) },
  { id: 'windows', name: t.PLATFORM_WINDOWS, downloads: single(getDesktopUrl('win')) },
  {
    id: 'linux',
    name: t.PLATFORM_LINUX,
    downloads: [
      { name: t.DEB, url: getDesktopUrl('linux', 'deb') },
      { name: t.TAR_GZ, url: getDesktopUrl('linux', 'tar.gz') },
    ],
  },
  {
    id: 'quest',
    name: t.PLATFORM_META_QUEST,
    downloads: single('https://www.meta.com/experiences/discord/25956082250713643/'),
  },
];

export const mobilePlatforms: Platform[] = [
  {
    id: 'ios',
    name: t.PLATFORM_IOS,
    downloads: single('https://itunes.apple.com/app/discord/id985746746'),
  },
  {
    id: 'android',
    name: t.PLATFORM_ANDROID,
    downloads: single('https://play.google.com/store/apps/details?id=com.discord'),
  },
];

/** The platform this runs on, to highlight it. */
export const getCurrentPlatform = (): PlatformId | undefined => {
  const { userAgent } = navigator;

  if (/iPhone|iPad/.test(userAgent)) {
    return 'ios';
  }

  if (userAgent.includes('Android')) {
    return 'android';
  }

  if (userAgent.includes('Windows')) {
    return 'windows';
  }

  if (userAgent.includes('Mac OS')) {
    return 'mac';
  }

  return userAgent.includes('Linux') ? 'linux' : undefined;
};

/** Downloads the desktop app for the platform this runs on, or the Windows one when there's none for it. */
export const openCurrentDownload = () => {
  const platform = desktopPlatforms.find(({ id }) => id === getCurrentPlatform()) ?? desktopPlatforms[1];

  window.open(platform.downloads.at(-1)!.url, '_blank', 'noopener');
};
