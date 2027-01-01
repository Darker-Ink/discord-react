export type PlatformId = 'mac' | 'windows' | 'linux' | 'quest' | 'ios' | 'android';

export interface Platform {
  id: PlatformId;
  name: string;

  /** More than one opens a menu. */
  downloads: { name: string; url: string }[];
}

const getDesktopUrl = (platform: string, format?: string) => {
  return `https://discord.com/api/download?${new URLSearchParams({ platform, ...(format && { format }) })}`;
};

const single = (url: string) => [{ name: 'Download', url }];

export const desktopPlatforms: Platform[] = [
  { id: 'mac', name: 'MacOS', downloads: single(getDesktopUrl('osx')) },
  { id: 'windows', name: 'Windows', downloads: single(getDesktopUrl('win')) },
  {
    id: 'linux',
    name: 'Linux',
    downloads: [
      { name: 'Deb', url: getDesktopUrl('linux', 'deb') },
      { name: 'Tar', url: getDesktopUrl('linux', 'tar.gz') },
    ],
  },
  {
    id: 'quest',
    name: 'Meta Quest',
    downloads: single('https://www.meta.com/experiences/discord/25956082250713643/'),
  },
];

export const mobilePlatforms: Platform[] = [
  {
    id: 'ios',
    name: 'Apple iOS',
    downloads: single('https://itunes.apple.com/app/discord/id985746746'),
  },
  {
    id: 'android',
    name: 'Android',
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
