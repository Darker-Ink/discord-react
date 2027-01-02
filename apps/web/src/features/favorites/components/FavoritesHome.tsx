import { intl, t } from '@discord/i18n';
import { Button, Heading, PlusMediumIcon, Text } from 'discord-mana';
import { openAddFavorites } from '@/features/favorites/lib/favorites';
import picture from '@/features/favorites/assets/favorites-empty.png';
import styles from './FavoritesHome.module.css';

/** The Favorites page while no channel is open. */
export const FavoritesHome = () => (
  <main className={styles.page}>
    <img src={picture} width={197} height={107} alt="" draggable={false} />

    <div>
      <Heading variant="heading-xl/semibold" className={styles.title}>
        {intl.string(t.FAVORITES_GUILD_EMPTY_TITLE)}
      </Heading>

      <Text variant="body-md/normal" color="text-muted" className={styles.body}>
        {intl.string(t.FAVORITES_GUILD_EMPTY_BODY)}
      </Text>
    </div>

    <Button
      text={intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES)}
      icon={PlusMediumIcon}
      onClick={() => openAddFavorites()}
    />
  </main>
);
