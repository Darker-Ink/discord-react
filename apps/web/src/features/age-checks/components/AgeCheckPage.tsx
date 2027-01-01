import { intl, t } from '@discord/i18n';
import { ArrowLargeLeftIcon, Button, ModalRoot, RefreshIcon, type ModalRenderProps } from 'discord-mana';
import { useEffect, useState } from 'react';
import styles from './AgeCheckPage.module.css';

/** What the page needs for taking pictures and for passkeys. */
const PERMISSIONS = 'camera; microphone; publickey-credentials-get; publickey-credentials-create';

interface AgeCheckPageProps extends ModalRenderProps {
  url: string;
  onDone: () => void;
}

/** The page of the company that does the age check. It says when it's done. */
export const AgeCheckPage = ({ url, onDone, transitionState, onClose }: AgeCheckPageProps) => {
  const [loadCount, setLoadCount] = useState(0);

  useEffect(() => {
    const handleMessage = ({ origin, data }: MessageEvent<{ eventType?: string } | null>) => {
      if (origin !== new URL(url).origin) {
        return;
      }

      if (data?.eventType === 'Verification.Result') {
        onClose();
        onDone();
      } else if (data?.eventType === 'Widget.ExitReview') {
        onClose();
      }
    };

    window.addEventListener('message', handleMessage);

    return () => window.removeEventListener('message', handleMessage);
  }, [url, onClose, onDone]);

  return (
    <ModalRoot
      className={styles.modal}
      transitionState={transitionState}
      aria-label={intl.string(t.AGE_VERIFICATION_A11Y_LABEL)}
    >
      <iframe
        key={loadCount}
        className={styles.page}
        title={intl.string(t.AGE_VERIFICATION_A11Y_LABEL)}
        src={url}
        allow={PERMISSIONS}
      />

      <div className={styles.buttons}>
        <Button
          fullWidth
          variant="secondary"
          icon={ArrowLargeLeftIcon}
          text={intl.string(t.AGE_ASSURANCE_CHOSE_ANOTHER_METHOD_LABEL)}
          onClick={onClose}
        />

        <Button
          fullWidth
          variant="secondary"
          icon={RefreshIcon}
          text={intl.string(t.AGE_ASSURANCE_RELOAD_LABEL)}
          onClick={() => setLoadCount((count) => count + 1)}
        />
      </div>
    </ModalRoot>
  );
};
