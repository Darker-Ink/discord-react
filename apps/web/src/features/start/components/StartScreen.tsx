import { Heading, ScrollerAuto, Text } from 'discord-mana';
import { InstanceSelect } from '@/features/instances';
import { ProfilePreview, SettingsList } from '@/features/settings';
import styles from './StartScreen.module.css';

const runtime = window.desktop ? `Electron ${window.desktop.versions.electron}` : 'the browser';

/** Stands in for the login screen until there is one. */
export const StartScreen = () => (
  <ScrollerAuto className={styles.screen}>
    <main className={styles.content}>
      <header className={styles.header}>
        <Heading variant="heading-xxl/semibold">discord-react</Heading>
        <Text variant="body-md/normal" color="text-muted">
          Running in {runtime}. There is no login yet.
        </Text>
      </header>
      <InstanceSelect />
      <ProfilePreview />
      <SettingsList />
    </main>
  </ScrollerAuto>
);
