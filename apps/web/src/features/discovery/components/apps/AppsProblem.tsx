import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import confusedBot from '@/features/discovery/assets/confused-bot.svg';
import styles from './AppsProblem.module.css';

/** When the apps don't load. */
export const AppsProblem = () => (
  <div className={styles.problem}>
    <img className={styles.image} src={confusedBot} alt={intl.string(t.APP_DIRECTORY_CONFUSED_CLYDE_IMAGE_ALT)} />

    <Heading variant="heading-xl/semibold" className={styles.title}>
      {intl.string(t.APP_DIRECTORY_ERROR_HEADING)}
    </Heading>

    <Text variant="body-md/normal" color="text-default">
      {intl.string(t.APP_DIRECTORY_ERROR_BODY)}
    </Text>
  </div>
);
