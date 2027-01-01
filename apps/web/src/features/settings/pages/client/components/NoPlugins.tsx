import { Heading, isThemeLight, Text, useThemeContext } from 'discord-mana';
import darkPicture from '@/features/settings/pages/client/assets/no-plugins-dark.svg';
import lightPicture from '@/features/settings/pages/client/assets/no-plugins-light.svg';
import styles from './NoPlugins.module.css';

interface NoPluginsProps {
  title: string;
  description?: string;
}

export const NoPlugins = ({ title, description }: NoPluginsProps) => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.empty}>
      <img className={styles.picture} src={isThemeLight(theme) ? lightPicture : darkPicture} alt="" />

      <Heading variant="heading-md/semibold" color="text-strong">
        {title}
      </Heading>

      {description && (
        <Text variant="body-sm/normal" color="text-subtle">
          {description}
        </Text>
      )}
    </div>
  );
};
