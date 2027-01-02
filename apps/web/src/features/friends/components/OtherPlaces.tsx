import { intl, t } from '@discord/i18n';
import { Clickable, CompassIcon, Heading, Text, tokens } from 'discord-mana';
import { openDiscovery } from '@/features/discovery/lib/openDiscovery';
import { ArrowIcon } from './ArrowIcon';
import styles from './OtherPlaces.module.css';

/** Where to find people without knowing their names. */
export const OtherPlaces = () => (
  <>
    <header className={styles.header}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.ADD_FRIEND_MAKE_FRIENDS_TITLE)}
      </Heading>

      <Text tag="div" variant="heading-sm/medium">
        {intl.string(t.POMELO_ADD_FRIEND_OTHER_PLACES_DESCRIPTION)}
      </Text>
    </header>

    <div className={styles.places}>
      <Clickable className={styles.place} onClick={openDiscovery}>
        <div className={styles.icon}>
          <CompassIcon color={tokens.colors.WHITE} />
        </div>

        <Text className={styles.name} variant="body-md/medium">
          {intl.string(t.ADD_FRIEND_EXPLORE_PUBLIC_SERVERS)}
        </Text>

        <ArrowIcon className={styles.arrow} />
      </Clickable>
    </div>
  </>
);
