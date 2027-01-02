import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChatIcon, Heading, Text, TextIcon, VoiceNormalIcon } from 'discord-mana';
import { openAddFavorites } from '@/features/favorites/lib/favorites';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './EmptyFavorites.module.css';
import { AddFavoritesMenu } from './FavoriteList';

const ROWS = [{ Icon: TextIcon }, { Icon: VoiceNormalIcon, isLong: true }, { Icon: ChatIcon }];

/** What's in the list of the Favorites page before there are any. */
export const EmptyFavorites = () => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => <AddFavoritesMenu onClose={onClose} />);

  return (
    <div className={styles.list} onContextMenu={openContextMenu}>
      <div className={styles.text}>
        <Heading variant="heading-sm/semibold">{intl.string(t.FAVORITES_GUILD_EMPTY_SIDEBAR_TITLE)}</Heading>

        <Text variant="body-sm/medium" color="text-muted">
          {intl.format(t.FAVORITES_GUILD_EMPTY_SIDEBAR_BODY_V2, {
            onClick: () => openAddFavorites(),
          })}
        </Text>
      </div>

      <div className={styles.divider} />

      <div className={styles.rows} aria-hidden>
        {ROWS.map(({ Icon, isLong }, index) => (
          <div key={index} className={styles.row}>
            <Icon size="xs" color="var(--icon-muted)" />
            <div className={clsx(styles.bar, isLong && styles.long)} />
          </div>
        ))}
      </div>

      {contextMenu}
    </div>
  );
};
