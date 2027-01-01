import { isCategory } from '@discord/core';
import { isThemeDark, useThemeContext } from 'discord-mana';
import categoryDark from '@/features/channel-settings/assets/category-dark.svg';
import categoryLight from '@/features/channel-settings/assets/category-light.svg';
import channelDark from '@/features/channel-settings/assets/channel-dark.svg';
import channelLight from '@/features/channel-settings/assets/channel-light.svg';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import styles from './SettingsPicture.module.css';

/** At the end of the page. */
export const SettingsPicture = () => {
  const { channel } = useOpenChannel();
  const isDark = isThemeDark(useThemeContext().theme);
  const [dark, light] = isCategory(channel) ? [categoryDark, categoryLight] : [channelDark, channelLight];

  return (
    <div className={styles.frame}>
      <img src={isDark ? dark : light} alt="" width={280} height={165} />
    </div>
  );
};
