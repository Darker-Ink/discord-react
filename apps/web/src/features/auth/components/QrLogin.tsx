import type { RemoteAuthState } from '@discord-react/core';
import qrCodeLogoUrl from '@/features/auth/assets/qr-code-logo.png?url';
import { AvatarSizes, Heading, HeadingLevel, Spinner, StatusTypes, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { useRemoteAuth } from '@/features/auth/hooks/useRemoteAuth';
import { showPasskeyNotice } from '@/features/auth/lib/passkeyNotice';
import { QrCode } from '@/shared/components/QrCode';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { AuthLink } from './AuthLink';
import styles from './QrLogin.module.css';

const QrText = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <Heading variant="heading-xl/semibold" color="text-strong" className={styles.title}>
      {title}
    </Heading>

    <Text variant="body-md/normal" color="text-default">
      {children}
    </Text>
  </>
);

const Step = ({ state, onRestart }: { state: RemoteAuthState; onRestart: () => void }) => {
  switch (state.step) {
    case 'scanned':
      return (
        <div className={styles.step} data-is-next>
          <UserAvatar
            className={styles.avatar}
            user={state.user}
            size={AvatarSizes.SIZE_120}
            status={StatusTypes.ONLINE}
            isMobile
          />

          <QrText title="Check your phone!">Logging in as {state.user.username}</QrText>

          <div className={styles.startOver}>
            <AuthLink text="Not me, start over" onClick={onRestart} />
          </div>
        </div>
      );

    case 'logging-in':
      return (
        <div className={styles.step}>
          <Spinner />
        </div>
      );

    default:
      return (
        <div className={styles.step}>
          <div className={styles.code}>
            {state.step === 'ready' ? (
              <QrCode
                value={state.url}
                size={160}
                logo={qrCodeLogoUrl}
                aria-label="QR code to log in with the Discord mobile app"
              />
            ) : (
              <Spinner aria-label="QR code login is loading" />
            )}
          </div>

          <QrText title="Log in with QR Code">
            Scan this with the <strong>Discord mobile app</strong> to log in instantly.
          </QrText>

          <div className={styles.passkey}>
            <AuthLink text="Or sign in with a passkey" onClick={showPasskeyNotice} />
          </div>
        </div>
      );
  }
};

/** The right side of the login, for people who are logged in on their phone. */
export const QrLogin = () => {
  const { state, restart } = useRemoteAuth();

  return (
    <aside className={styles.side}>
      <HeadingLevel>
        <Step state={state} onRestart={restart} />
      </HeadingLevel>
    </aside>
  );
};
