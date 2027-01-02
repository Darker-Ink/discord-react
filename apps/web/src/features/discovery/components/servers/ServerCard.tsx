import type { DiscoverableGuild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Clickable,
  getGuildIconURL,
  Heading,
  isThemeLight,
  Mask,
  MaskIDs,
  Menu,
  MenuGroup,
  Spinner,
  Text,
  useGuildProfileAssets,
  useThemeContext,
} from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import darkSplash from '@/features/discovery/assets/discovery-splash-dark.svg';
import lightSplash from '@/features/discovery/assets/discovery-splash-light.svg';
import hubSplash from '@/features/discovery/assets/hub-splash.svg';
import { visitServer } from '@/features/discovery/lib/enterServer';
import { ServerBadge } from '@/features/guilds/components/ServerBadge';
import { useContextMenu, type ContextMenuProps } from '@/shared/hooks/useContextMenu';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import styles from './ServerCard.module.css';
import { ServerProfileButton } from './ServerProfileButton';

const ICON_SIZE = 48;
const SPLASH_WIDTH = 300;

/** Hubs don't say how many members they have. */
export type ServerCardGuild = Pick<DiscoverableGuild, 'id' | 'name' | 'icon' | 'description' | 'features'> &
  Partial<Pick<DiscoverableGuild, 'discovery_splash' | 'approximate_member_count' | 'approximate_presence_count'>>;

interface ServerCardProps {
  guild: ServerCardGuild;

  /** Hubs have another picture when they have none of their own. */
  isHub?: boolean;
}

const ServerMenu = ({ guildId, onClose }: ContextMenuProps & { guildId: string }) => (
  <Menu
    navId="guild-discovery-context-menu"
    aria-label={intl.string(t.GENERIC_ACTIONS_MENU_LABEL)}
    onClose={onClose}
    onSelect={onClose}
  >
    <MenuGroup>{useCopyIdItem(intl.string(t.COPY_ID_GUILD), guildId)}</MenuGroup>
  </Menu>
);

/** A public server. A click goes there to look around. */
export const ServerCard = ({ guild, isHub = false }: ServerCardProps) => {
  const { id, name, description, features } = guild;
  const assets = useGuildProfileAssets();
  const { theme } = useThemeContext();
  const isDeveloper = useDeveloperMode();
  const isShownRef = useRef(true);
  const [isOpening, setOpening] = useState(false);
  const [isSplashLoaded, setSplashLoaded] = useState(false);

  const { openContextMenu, contextMenu } = useContextMenu((props) => <ServerMenu {...props} guildId={id} />);

  useEffect(() => {
    isShownRef.current = true;

    return () => {
      isShownRef.current = false;
    };
  }, []);

  const visit = async () => {
    setOpening(true);
    await visitServer(id);

    if (isShownRef.current) {
      setOpening(false);
    }
  };

  const ownSplash =
    guild.discovery_splash &&
    assets.guildDiscoverySplashURL({
      guildId: id,
      splash: guild.discovery_splash,
      size: SPLASH_WIDTH * window.devicePixelRatio,
    });

  const defaultSplash = isThemeLight(theme) ? lightSplash : darkSplash;
  const iconURL = getGuildIconURL({ ...guild, size: ICON_SIZE });

  return (
    <div className={styles.container}>
      {isOpening && (
        <div className={styles.opening}>
          <Spinner className={styles.spinner} type={Spinner.Type.PULSING_ELLIPSIS} />
        </div>
      )}

      <Clickable
        className={clsx(styles.card, isOpening && styles.disabled)}
        aria-label={intl.string(t.GLOBAL_DISCOVERY_SERVERS_A11Y_VIEW_SERVER)}
        onClick={isOpening ? undefined : () => void visit()}
        onContextMenu={isDeveloper ? openContextMenu : undefined}
      >
        <div className={styles.header}>
          <img
            src={ownSplash || (isHub ? hubSplash : defaultSplash)}
            alt=""
            className={clsx(styles.splash, isSplashLoaded && styles.loaded)}
            onLoad={() => setSplashLoaded(true)}
          />

          <ServerProfileButton guildId={id} className={styles.profileButton} />

          <div className={styles.icon}>
            <Mask mask={MaskIDs.SQUIRCLE} width={56} height={56}>
              <div className={styles.iconEdge}>
                <Mask mask={MaskIDs.SQUIRCLE} width={ICON_SIZE} height={ICON_SIZE}>
                  {iconURL && <img src={iconURL} alt="" className={styles.picture} />}
                </Mask>
              </div>
            </Mask>
          </div>
        </div>

        <div className={styles.info}>
          <div className={styles.title}>
            <ServerBadge features={features} className={styles.badge} />

            <Heading variant="heading-sm/semibold" className={styles.name}>
              {name}
            </Heading>
          </div>

          <Text className={styles.description} variant="body-sm/normal" color="text-default">
            {description}
          </Text>

          <div className={styles.counts}>
            {guild.approximate_presence_count !== undefined && (
              <Text className={clsx(styles.count, styles.online)} variant="body-xs/normal" color="text-default">
                {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_ONLINE, {
                  membersOnline: guild.approximate_presence_count,
                })}
              </Text>
            )}

            {guild.approximate_member_count !== undefined && (
              <Text className={styles.count} variant="body-xs/normal" color="text-default">
                {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_TOTAL, { count: guild.approximate_member_count })}
              </Text>
            )}
          </div>
        </div>
      </Clickable>

      {contextMenu}
    </div>
  );
};
