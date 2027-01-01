import { Heading, isThemeDark, Text, useThemeContext } from 'discord-mana';
import styles from './EmptyPicture.module.css';

interface EmptyPictureProps {
  darkPicture: string;
  lightPicture: string;
  width: number;
  height: number;
  title: string;
  note: string;
}

/** For a page that has nothing to show. */
export const EmptyPicture = ({ darkPicture, lightPicture, width, height, title, note }: EmptyPictureProps) => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.empty}>
      <img
        src={isThemeDark(theme) ? darkPicture : lightPicture}
        alt=""
        width={width}
        height={height}
        className={styles.picture}
      />

      <Heading variant="heading-lg/semibold" color="text-muted">
        {title}
      </Heading>

      <Text variant="body-md/normal" color="text-muted" className={styles.note}>
        {note}
      </Text>
    </div>
  );
};
