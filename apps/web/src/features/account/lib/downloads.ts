import type { ComponentType } from 'react';
import { AppleNeutralIcon, VrHeadsetIcon, type IconProps } from 'discord-mana';
import { AndroidIcon, LinuxIcon, WindowsIcon } from '@/features/account/components/download/PlatformIcons';

type PlatformId = 'mac' | 'windows' | 'linux' | 'quest' | 'ios' | 'android';

export interface Platform {
  id: PlatformId;
  name: string;
  icon: ComponentType<IconProps<'color'>>;

  /** More than one opens a menu. */
  downloads: { name: string; url: string }[];
}

const getDesktopUrl = (platform: string, format?: string) => {
  return `https://discord.com/api/download?${new URLSearchParams({ platform, ...(format && { format }) })}`;
};

const single = (url: string) => [{ name: 'Download', url }];

export const desktopPlatforms: Platform[] = [
  { id: 'mac', name: 'MacOS', icon: AppleNeutralIcon, downloads: single(getDesktopUrl('osx')) },
  { id: 'windows', name: 'Windows', icon: WindowsIcon, downloads: single(getDesktopUrl('win')) },
  {
    id: 'linux',
    name: 'Linux',
    icon: LinuxIcon,
    downloads: [
      { name: 'Deb', url: getDesktopUrl('linux', 'deb') },
      { name: 'Tar', url: getDesktopUrl('linux', 'tar.gz') },
    ],
  },
  {
    id: 'quest',
    name: 'Meta Quest',
    icon: VrHeadsetIcon,
    downloads: single('https://www.meta.com/experiences/discord/25956082250713643/'),
  },
];

export const mobilePlatforms: Platform[] = [
  {
    id: 'ios',
    name: 'Apple iOS',
    icon: AppleNeutralIcon,
    downloads: single('https://itunes.apple.com/app/discord/id985746746'),
  },
  {
    id: 'android',
    name: 'Android',
    icon: AndroidIcon,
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
