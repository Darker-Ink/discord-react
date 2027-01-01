import { intl, t } from '@discord-react/intl';
import { CloseButton, Heading, ScrollerAuto } from 'discord-mana';
import { useLocation } from 'wouter';
import { ThemePicker } from '@/features/themes';
import { ProfilePreview } from './ProfilePreview';
import { SettingsList } from './SettingsList';
import styles from './SettingsScreen.module.css';

/** This client's own settings. The account's settings aren't here yet. */
export const SettingsScreen = () => {
  const [, navigate] = useLocation();

  return (
    <ScrollerAuto className={styles.screen}>
      <main className={styles.content}>
        <header className={styles.header}>
          <Heading variant="heading-xxl/semibold">{intl.string(t.SETTINGS)}</Heading>
          <CloseButton onClick={() => navigate('/')} />
        </header>

        <ProfilePreview />
        <ThemePicker />
        <SettingsList />
      </main>
    </ScrollerAuto>
  );
};
