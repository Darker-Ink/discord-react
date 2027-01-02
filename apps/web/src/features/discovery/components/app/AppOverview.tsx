import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Heading, Text } from 'discord-mana';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import styles from './AppOverview.module.css';

const MarkdownView = lazy(async () => {
  const { MarkdownView: default_ } = await import('@/features/text-files/components/MarkdownView');

  return { default: default_ };
});

/** What the app says about itself. Of long ones it's only the start, until the user wants the rest. */
export const AppOverview = ({ app }: { app: DirectoryApplication }) => {
  const { detailed_description: long, short_description: short } = app.directory_entry ?? {};
  const textRef = useRef<HTMLDivElement>(null);
  const [isCut, setCut] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const text = long || short;

  useEffect(() => {
    const element = textRef.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => setCut(element.scrollHeight - element.clientHeight > 1));

    observer.observe(element);

    return () => observer.disconnect();
  }, [text]);

  if (!text) {
    return null;
  }

  const Chevron = isOpen ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <section className={styles.overview}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.APP_DIRECTORY_PROFILE_DESCRIPTION_HEADING)}
      </Heading>

      {/* A link that is cut off can still get the focus, and then has to be visible. */}
      <div ref={textRef} className={clsx(!isOpen && styles.cut)} onFocus={() => isCut && setOpen(true)}>
        {long ? (
          <div className={styles.long}>
            <Suspense>
              <MarkdownView text={long} rest="" />
            </Suspense>
          </div>
        ) : (
          <Text variant="body-md/normal" color="text-default">
            {short}
          </Text>
        )}
      </div>

      {(isCut || isOpen) && (
        <Clickable className={styles.toggle} onClick={() => setOpen(!isOpen)}>
          <Text variant="body-md/semibold" color="interactive-text-default">
            {intl.string(isOpen ? t.APP_DIRECTORY_PROFILE_SHOW_LESS : t.APP_DIRECTORY_PROFILE_SHOW_MORE)}
          </Text>

          <Chevron size="custom" width={18} height={18} color="currentColor" />
        </Clickable>
      )}
    </section>
  );
};
