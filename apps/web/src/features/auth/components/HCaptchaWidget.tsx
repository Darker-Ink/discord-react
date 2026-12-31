import { InlineNotice, isThemeLight, Spinner, useFocusLock, useThemeContext } from 'discord-mana';
import { useRef } from 'react';
import { useHCaptcha, type HCaptchaHookOptions } from '@/features/auth/hooks/useHCaptcha';
import styles from './CaptchaModal.module.css';

/** The puzzle is outside of the modal, which would take the focus back from it. */
const FocusRelease = () => {
  useFocusLock(useRef(null), { disable: true });

  return null;
};

export const HCaptchaWidget = (options: Omit<HCaptchaHookOptions, 'theme'>) => {
  const { theme } = useThemeContext();
  const { containerRef, status, retry } = useHCaptcha({ ...options, theme: isThemeLight(theme) ? 'light' : 'dark' });

  return (
    <>
      {status === 'failed' && (
        <InlineNotice
          type="critical"
          role="alert"
          message="The captcha couldn't be loaded."
          action={{ text: 'Try again', onClick: retry }}
        />
      )}

      {status === 'puzzle' && <FocusRelease />}

      <div className={styles.captcha} hidden={status === 'failed'}>
        {status === 'loading' && <Spinner className={styles.spinner} />}
        <div ref={containerRef} />
      </div>
    </>
  );
};
