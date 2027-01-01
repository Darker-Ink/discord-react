import { useRenderWindow } from 'discord-mana';
import { useEffect, type ReactNode } from 'react';
import { WindowButtons } from '@/shared/components/WindowButtons';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import styles from './PopoutWindow.module.css';

const setTitle = ({ document: page }: Window, title: string) => {
  page.title = title;
};

interface PopoutWindowProps {
  windowKey: string;
  title: string;
  children: ReactNode;
}

/** The whole page of a window, with the bar over it that moves it in the desktop app. */
export const PopoutWindow = ({ windowKey, title, children }: PopoutWindowProps) => {
  const view = useRenderWindow();
  const { isFullScreen } = useFullScreen();

  useEffect(() => {
    setTitle(view, title);
  }, [view, title]);

  return (
    <div className={styles.window}>
      {window.desktop && !isFullScreen && (
        <div className={styles.bar} onDoubleClick={() => window.desktop?.window.maximize(windowKey)}>
          <div className={styles.buttons} onDoubleClick={(event) => event.stopPropagation()}>
            <WindowButtons windowKey={windowKey} />
          </div>
        </div>
      )}

      <div className={styles.content}>{children}</div>
    </div>
  );
};
