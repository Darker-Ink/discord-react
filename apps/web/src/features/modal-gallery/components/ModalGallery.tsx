import { getText } from '@discord/i18n';
import { useEffect, useLayoutEffect } from 'react';
import { appearance } from '@discord/settings';
import { CustomizePanels } from '@/app/layout/CustomizePanels';
import { InboxButton } from '@/app/layout/InboxButton';
import { Button, Heading, ScrollerAuto, Select, Text } from 'discord-mana';
import { useFakeRequests } from '@/features/modal-gallery/hooks/useFakeRequests';
import { useSampleGroups } from '@/features/modal-gallery/hooks/useSampleGroups';
import { fillStores } from '@/features/modal-gallery/lib/fillStores';
import styles from './ModalGallery.module.css';

const { options: themes } = appearance.settings.theme;

/** `?theme=light` */
const applyThemeFromUrl = () => {
  const name = new URLSearchParams(window.location.search).get('theme');
  const theme = themes.find(({ value }) => value === name);

  if (theme) {
    appearance.set('theme', theme.value);
  }
};

/** Every modal with made up data, for looking at them without an account. */
export const ModalGallery = () => {
  const theme = appearance.use('theme');
  const groups = useSampleGroups();
  const total = groups.reduce((count, { modals }) => count + Object.keys(modals).length, 0);

  useFakeRequests(groups.flatMap(({ answers = [] }) => answers));
  useEffect(applyThemeFromUrl, []);
  useLayoutEffect(fillStores, []);

  return (
    <>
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
                options={themes.map(({ value, label }) => ({ id: value, value, label: getText(label) }))}
                value={theme}
                onSelectionChange={(next) => appearance.set('theme', next as typeof theme)}
              />
            </div>
          </header>

          {groups.map(({ id, title, modals }) => (
            <section key={id} className={styles.group}>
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

      <div className={styles.inbox}>
        <InboxButton />
      </div>

      <CustomizePanels className={styles.customize} />
    </>
  );
};
