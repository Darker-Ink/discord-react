import { intl, t } from '@discord/i18n';
import { Button, CircleXIcon, Clickable, Heading, HeadingLevel, ScrollerThin } from 'discord-mana';
import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react';
import { openSettings } from '@/features/settings';
import styles from './CustomizePanel.module.css';

interface CustomizePanelProps {
  title: string;
  titleMark?: ReactNode;

  /** What's picked doesn't stay. */
  isPreview: boolean;

  /** Where the button at the bottom leads. */
  settingsKey: string;

  onClose: () => void;
  onClickOutside?: () => void;
  children: ReactNode;
}

/** Next to the app, so it can be seen what a theme or an icon looks like. */
export const CustomizePanel = ({
  title,
  titleMark,
  isPreview,
  settingsKey,
  onClose,
  onClickOutside,
  children,
}: CustomizePanelProps) => {
  const ref = useRef<HTMLElement>(null);

  const handlePress = useEffectEvent((event: MouseEvent) => {
    if (isPreview && !ref.current?.contains(event.target as Node)) {
      onClickOutside?.();
    }
  });

  useEffect(() => {
    document.addEventListener('mousedown', handlePress);

    return () => document.removeEventListener('mousedown', handlePress);
  }, []);

  return (
    <aside ref={ref} aria-label={title} className={styles.panel}>
      <HeadingLevel>
        <header className={styles.header}>
          <Heading variant="heading-lg/semibold">{title}</Heading>
          {titleMark}

          <Clickable aria-label={intl.string(t.CLOSE)} className={styles.close} onClick={onClose}>
            <CircleXIcon color="currentColor" className={styles.closeIcon} />
          </Clickable>
        </header>

        <ScrollerThin className={styles.body}>
          <div className={styles.content}>{children}</div>
        </ScrollerThin>

        <footer className={styles.footer}>
          <Button
            variant="secondary"
            fullWidth
            text={intl.string(
              isPreview ? t.CLIENT_THEMES_EDITOR_EXIT_PREVIEW : t.CLIENT_THEMES_EDITOR_RETURN_TO_SETTINGS,
            )}
            onClick={() => {
              onClose();
              openSettings(settingsKey);
            }}
          />
        </footer>
      </HeadingLevel>
    </aside>
  );
};
