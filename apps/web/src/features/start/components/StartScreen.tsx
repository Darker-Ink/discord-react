import { Heading, ScrollerAuto, Text } from 'discord-mana';
import { ProfilePreview, SettingsList } from '@/features/settings';
import { ThemePicker } from '@/features/themes';
import styles from './StartScreen.module.css';

const runtime = window.desktop ? `Electron ${window.desktop.versions.electron}` : 'the browser';

/** Placeholder until there's a login. */
export const StartScreen = () => (
  <ScrollerAuto className={styles.screen}>
    <main className={styles.content}>
      <header className={styles.header}>
        <Heading variant="heading-xxl/semibold">discord-react</Heading>

        <Text variant="body-md/normal" color="text-muted">
          Running in {runtime}. There is no login yet.
        </Text>
      </header>

      <ProfilePreview />
      <ThemePicker />
      <SettingsList />
    </main>
  </ScrollerAuto>
);
