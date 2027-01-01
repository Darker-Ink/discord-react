import { Spinner, SpinnerTypes, useFocusLock } from 'discord-mana';
import { useRef } from 'react';
import { useHCaptcha, type HCaptchaHookOptions } from '@/features/auth/hooks/useHCaptcha';
import styles from './CaptchaModal.module.css';

/** The puzzle is outside of the modal, which would take the focus back from it. */
const FocusRelease = () => {
  useFocusLock(useRef(null), { disable: true });

  return null;
};

export const HCaptchaWidget = (options: HCaptchaHookOptions) => {
  const { containerRef, isPuzzleOpen } = useHCaptcha(options);

  return (
    <>
      {isPuzzleOpen && <FocusRelease />}

      <div className={styles.captcha}>
        {options.challenge.invisible && <Spinner type={SpinnerTypes.SPINNING_CIRCLE} />}
        <div ref={containerRef} />
      </div>
    </>
  );
};
