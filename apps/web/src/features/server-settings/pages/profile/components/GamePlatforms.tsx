import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  GameControllerIcon,
  HiddenVisually,
  MobilePhoneIcon,
  RobloxNeutralIcon,
  ScreenIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './GamePlatforms.module.css';

/** In the order they're shown. */
const PLATFORMS: { id: string; icon: ComponentType<IconProps<'color'>>; label: PlainMessage }[] = [
  { id: 'desktop', icon: ScreenIcon, label: t.GAME_PROFILE_PLATFORM_DESKTOP },
  { id: 'mobile', icon: MobilePhoneIcon, label: t.GAME_PROFILE_PLATFORM_MOBILE },
  { id: 'console', icon: GameControllerIcon, label: t.GAME_PROFILE_PLATFORM_CONSOLE },
  { id: 'roblox', icon: RobloxNeutralIcon, label: t.GAME_PROFILE_PLATFORM_ROBLOX },
];

/** What a game can be played on. */
export const GamePlatforms = ({ platforms = [] }: { platforms?: string[] }) => {
  const shown = PLATFORMS.filter(({ id }) => platforms.includes(id));
  const names = shown.map(({ label }) => intl.string(label));

  return (
    <>
      <span className={styles.platforms} aria-hidden>
        {shown.map(({ id, icon: Icon }) => (
          <span key={id} className={styles.platform}>
            <Icon size="xs" color="currentColor" />
          </span>
        ))}
      </span>

      {names.length > 0 && <HiddenVisually>{new Intl.ListFormat(intl.currentLocale).format(names)}</HiddenVisually>}
    </>
  );
};
