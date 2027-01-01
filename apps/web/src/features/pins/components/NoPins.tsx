import { intl, t } from '@discord-react/intl';
import { isThemeLight, Text, useThemeContext } from 'discord-mana';
import darkPicture from '@/features/pins/assets/no-pins-dark.svg';
import lightPicture from '@/features/pins/assets/no-pins-light.svg';
import styles from './NoPins.module.css';

export const NoPins = ({ isPrivate }: { isPrivate: boolean }) => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.empty}>
      <img className={styles.picture} src={isThemeLight(theme) ? lightPicture : darkPicture} alt="" />

      <Text variant="body-md/medium" className={styles.text}>
        {intl.string(isPrivate ? t.NO_PINS_IN_DM : t.NO_PINS_IN_CHANNEL)}
      </Text>
    </div>
  );
};
