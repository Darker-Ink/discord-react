import { ME, type User } from '@discord/core';
import clsx from 'clsx';
import {
  getDisplayProfile,
  ThemeTypes,
  useImagePalette,
  useProfileThemeStyle,
  UserProfileThemeTypes,
  type APIUserProfile,
} from 'discord-mana';
import type { CSSProperties, ReactNode } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './UserBackdrop.module.css';

/** The size in which an avatar is looked at for its color. */
const SAMPLE_SIZE = 80;

/** Like `--primary-800`. */
const FALLBACK_COLOR = '#121214';

interface UserBackdropProps {
  user: User;
  guildId: string | undefined;
  children: ReactNode;
}

/** What's behind an avatar in a call: the colors of the profile if it's known, or the color of the avatar. */
export const UserBackdrop = ({ user, guildId, children }: UserBackdropProps) => {
  const profile = useClientStore('profiles', ({ profiles }) => {
    const known = profiles[user.id] ?? {};

    return (known[guildId ?? ME] ?? known[ME])?.profile as APIUserProfile | null | undefined;
  });

  const [backgroundColor] = useImagePalette(getAvatarURL(user, guildId, { size: SAMPLE_SIZE }), FALLBACK_COLOR);
  const [primaryColor, secondaryColor] = (profile && getDisplayProfile(profile, guildId).themeColors) ?? [null, null];

  const { profileThemeStyle, profileThemeClassName } = useProfileThemeStyle({
    theme: ThemeTypes.DARK,
    themeType: UserProfileThemeTypes.VIDEO_TILE_BACKGROUND,
    primaryColor,
    secondaryColor,
  });

  const hasTheme = primaryColor !== null;

  return (
    <div
      className={clsx(styles.backdrop, hasTheme && [styles.themed, profileThemeClassName])}
      style={hasTheme ? profileThemeStyle : ({ backgroundColor } as CSSProperties)}
    >
      {children}
    </div>
  );
};
