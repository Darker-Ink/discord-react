import { clsx } from 'clsx';
import { useEffect, type ReactNode } from 'react';
import { useWindowState } from '@/features/settings/hooks/useWindowState';
import { SETTING_ATTRIBUTE } from '@/features/settings/lib/navigation/attributes';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';
import styles from './SettingAnchor.module.css';

const FLASH_DURATION = 2250;

interface SettingAnchorProps {
  settingKey: string;
  children: ReactNode;
}

/** Where the window scrolls to, and what lights up when the user is brought to a setting. */
export const SettingAnchor = ({ settingKey, children }: SettingAnchorProps) => {
  const isFlashing = useWindowState((state) => state.flashing === settingKey);

  useEffect(() => {
    if (!isFlashing) {
      return;
    }

    const timeout = setTimeout(() => windowStore.setState({ flashing: undefined }), FLASH_DURATION);

    return () => clearTimeout(timeout);
  }, [isFlashing]);

  return (
    <div
      tabIndex={-1}
      className={clsx(styles.anchor, isFlashing && styles.flashing)}
      {...{ [SETTING_ATTRIBUTE]: settingKey }}
    >
      {children}
    </div>
  );
};
