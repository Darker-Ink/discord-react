import { useEffect } from 'react';
import { appearance } from '@discord-react/settings';
import { Button, Heading, ScrollerAuto, Select, Text } from 'discord-mana';
import { openSample, sampleGroups } from '@/features/modal-gallery/lib/samples';
import styles from './ModalGallery.module.css';

const { options: themes } = appearance.settings.theme;
const total = sampleGroups.reduce((count, { modals }) => count + Object.keys(modals).length, 0);

/** `?theme=light&open=Servers/Leave server` sets the theme and opens a modal right away. */
const applySearchParams = () => {
  const params = new URLSearchParams(window.location.search);
  const theme = themes.find(({ value }) => value === params.get('theme'));
  const path = params.get('open');

  if (theme) {
    appearance.set('theme', theme.value);
  }

  if (path) {
    openSample(path);
  }
};

/** Every modal with made up data, for looking at them without an account. */
export const ModalGallery = () => {
  const theme = appearance.use('theme');

  useEffect(applySearchParams, []);

  return (
    <ScrollerAuto className={styles.screen}>
      <main className={styles.content}>
        <header className={styles.header}>
          <div>
            <Heading variant="heading-xxl/semibold">Modals</Heading>

            <Text variant="body-md/normal" color="text-muted">
              {total} modals with made up data.
            </Text>
          </div>

          <div className={styles.theme}>
            <Select
              label="Theme"
              selectionMode="single"
              options={themes.map((option) => ({ id: option.value, ...option }))}
              value={theme}
              onSelectionChange={(next) => appearance.set('theme', next as typeof theme)}
            />
          </div>
        </header>

        {sampleGroups.map(({ title, modals }) => (
          <section key={title} className={styles.group}>
            <Heading variant="heading-md/semibold">{title}</Heading>

            <div className={styles.modals}>
              {Object.entries(modals).map(([name, open]) => (
                <Button key={name} size="sm" variant="secondary" text={name} onClick={() => void open()} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </ScrollerAuto>
  );
};
