import { intl, t } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  Clickable,
  EyeSlashIcon,
  Menu,
  MenuGroup,
  MenuItem,
  PlusMediumIcon,
  Popout,
  StarIcon,
  Text,
  Tooltip,
  TrashIcon,
} from 'discord-mana';
import { useRef } from 'react';
import { useLocation } from 'wouter';
import headerStyles from '@/features/channel-list/components/GuildHeader.module.css';
import { openFavoriteThreadSettings } from '@/features/favorites/lib/favorites';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { client } from '@/shared/lib/client';
import { getChannelPath, isFavoritesOpen } from '@/shared/lib/routes';
import { AddFavoritesMenu } from './FavoriteList';
import styles from './FavoritesHeader.module.css';

const MENU_SPACING = 4;

/** What the user can do with the whole page. It's in the server list too. */
export const FavoritesMenu = ({ onClose }: { onClose: () => void }) => {
  const [, navigate] = useLocation();
  const isDeveloper = useDeveloperMode();

  const leave = () => {
    if (isFavoritesOpen()) {
      navigate(getChannelPath(null));
    }
  };

  const hide = () => {
    client.settings.set('showFavoritesServer', false);
    leave();
  };

  const reset = () => {
    leave();
    client.settings.resetFavoriteChannels();
  };

  return (
    <Menu
      variant="fixed"
      navId="favorites-page-menu"
      aria-label={intl.string(t.GUILD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id="threads"
          label={intl.string(t.FAVORITES_GUILD_THREAD_SETTINGS)}
          action={openFavoriteThreadSettings}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="hide"
          label={intl.string(t.FAVORITES_GUILD_CONTEXT_MENU_HIDE_SERVER)}
          color="danger"
          icon={EyeSlashIcon}
          action={hide}
        />
      </MenuGroup>

      {/* Discord only has it for developers too. */}
      <MenuGroup>
        {isDeveloper && (
          <MenuItem
            id="reset"
            label={intl.string(t.FAVORITES_GUILD_CONTEXT_MENU_RESET_SERVER)}
            color="danger"
            icon={TrashIcon}
            action={reset}
          />
        )}
      </MenuGroup>
    </Menu>
  );
};

/** The title of the Favorites page. Clicking it opens its menu. */
export const FavoritesHeader = () => {
  const contentRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const label = intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES);
  const name = intl.string(t.FAVORITES_GUILD_NAME);
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => <FavoritesMenu onClose={onClose} />);

  return (
    <header className={headerStyles.header} onContextMenu={openContextMenu}>
      <div ref={contentRef} className={headerStyles.content}>
        <Popout
          targetElementRef={contentRef}
          position="bottom"
          align="center"
          spacing={MENU_SPACING}
          renderPopout={({ closePopout }) => <FavoritesMenu onClose={closePopout} />}
        >
          {(popoutProps, { isShown }) => {
            const Arrow = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

            return (
              <Clickable
                {...popoutProps}
                className={headerStyles.button}
                aria-label={intl.formatToPlainString(t.GUILD_SIDEBAR_ACTIONS_BUTTON, { guildName: name })}
              >
                <div className={headerStyles.name}>
                  <StarIcon className={styles.star} size="custom" width={20} height={20} color="currentColor" />

                  <Text variant="body-md/semibold" color="none" lineClamp={1}>
                    {name}
                  </Text>
                </div>

                <Arrow className={headerStyles.arrow} size="xs" color="currentColor" />
              </Clickable>
            );
          }}
        </Popout>

        <Popout
          targetElementRef={addRef}
          position="bottom"
          align="left"
          spacing={MENU_SPACING}
          renderPopout={({ closePopout }) => <AddFavoritesMenu onClose={closePopout} />}
        >
          {(popoutProps, { isShown }) => (
            <Tooltip text={label} position="bottom" shouldShow={!isShown} ariaHidden>
              <Clickable {...popoutProps} innerRef={addRef} className={headerStyles.invite} aria-label={label}>
                <PlusMediumIcon size="refresh_sm" color="currentColor" />
              </Clickable>
            </Tooltip>
          )}
        </Popout>
      </div>

      {contextMenu}
    </header>
  );
};
