import { ActivityType, isSpotifyActivity, type Activity } from '@discord/core';
import { SpotifyLogoIcon } from 'discord-mana';
import unknownGame from '@/features/active-now/assets/unknown-game.svg';
import twitchLogo from '@/features/settings/pages/connected-apps/assets/services/twitch.svg';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getAppIconURL } from '@/shared/lib/cdn';
import styles from './GameIcon.module.css';

const SPOTIFY_GREEN = '#1ed760';

interface GameIconProps {
  activity: Activity;

  /** In pixels. */
  size: number;
}

/** The logo of what someone plays, hears or streams. */
export const GameIcon = ({ activity, size }: GameIconProps) => {
  const app = useClientStore('widgetConfigs', ({ applications }) => applications[activity.application_id ?? '']);

  if (isSpotifyActivity(activity)) {
    return <SpotifyLogoIcon color={SPOTIFY_GREEN} width={size} height={size} />;
  }

  const appIcon = (app?.icon && getAppIconURL(app, size * 2)) || unknownGame;
  const src = activity.type === ActivityType.Streaming ? twitchLogo : appIcon;

  return <img className={styles.icon} src={src} width={size} height={size} alt="" />;
};
