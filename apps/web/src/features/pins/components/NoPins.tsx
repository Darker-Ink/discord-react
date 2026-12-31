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
        {isPrivate
          ? "This direct message doesn't have\nany pinned messages... yet."
          : "This channel doesn't have any\npinned messages... yet."}
      </Text>
    </div>
  );
};
