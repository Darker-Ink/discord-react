import type { RemoteAuthState } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import qrCodeLogoUrl from '@/features/auth/assets/qr-code-logo.png?url';
import { AvatarSizes, Heading, HeadingLevel, Spinner, StatusTypes, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import type { PasskeyLogin } from '@/features/auth/hooks/usePasskeyLogin';
import { useRemoteAuth } from '@/features/auth/hooks/useRemoteAuth';
import { QrCode } from '@/shared/components/QrCode';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { AuthLink } from './AuthLink';
import { PasskeyLink } from './PasskeyLink';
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

interface StepProps {
  state: RemoteAuthState;
  passkey: PasskeyLogin;
  onRestart: () => void;
}

const Step = ({ state, passkey, onRestart }: StepProps) => {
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

          <QrText title={intl.string(t.CONFIRM_QR_CHECK_YOUR_PHONE)}>
            {intl.format(t.LOGIN_AS, { username: state.user.username })}
          </QrText>

          <div className={styles.startOver}>
            <AuthLink text={intl.string(t.QR_CODE_LOGIN_START_OVER)} onClick={onRestart} />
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
                aria-label={intl.string(t.LOGIN_WITH_QR_CODE_ALT)}
              />
            ) : (
              <Spinner aria-label={intl.string(t.LOGIN_WITH_QR_LOADING_LABEL)} />
            )}
          </div>

          <QrText title={intl.string(t.LOGIN_WITH_QR)}>{intl.format(t.LOGIN_WITH_QR_DESCRIPTION, {})}</QrText>

          <div className={styles.passkey}>
            <PasskeyLink passkey={passkey} />
          </div>
        </div>
      );
  }
};

/** The right side of the login, for people who are logged in on their phone. */
export const QrLogin = ({ passkey }: { passkey: PasskeyLogin }) => {
  const { state, restart } = useRemoteAuth();

  return (
    <aside className={styles.side}>
      <HeadingLevel>
        <Step state={state} passkey={passkey} onRestart={restart} />
      </HeadingLevel>
    </aside>
  );
};
