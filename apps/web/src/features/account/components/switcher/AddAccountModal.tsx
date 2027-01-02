import { intl, t } from '@discord/i18n';
import { BaseModal, ModalActionBar, ModalBody, ModalHeader, TextButton, type ModalRenderProps } from 'discord-mana';
import { CredentialsFields, QrLogin, useLogin, usePasskeyLogin, useTokenLoginShortcut } from '@/features/auth';
import { ServerButton, ServerLine } from '@/features/servers';
import { currentServer } from '@/shared/lib/server/currentServer';
import styles from './AddAccountModal.module.css';
import { AddAccountStep } from './AddAccountStep';

interface AddAccountModalProps extends ModalRenderProps {
  /** Opens what was there before. */
  onBack?: () => void;
}

/** Logs in to one more account. The app changes to it then, which closes this. */
export const AddAccountModal = ({ onBack, ...props }: AddAccountModalProps) => {
  const login = useLogin('');
  const passkey = usePasskeyLogin();

  useTokenLoginShortcut();

  if (login.step.name !== 'credentials') {
    return <AddAccountStep {...props} step={login.step} login={login} />;
  }

  const goBack = () => {
    props.onClose();
    onBack?.();
  };

  return (
    <BaseModal {...props} size="lg" aria-label={intl.string(t.MULTI_ACCOUNT_LOGIN_TITLE)}>
      <ModalHeader
        title={intl.string(t.MULTI_ACCOUNT_LOGIN_TITLE)}
        subtitle={intl.string(t.MULTI_ACCOUNT_LOGIN_SUBTITLE)}
      />

      <ModalBody>
        <div className={styles.columns}>
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              login.logIn();
            }}
          >
            <ServerButton isInModal />
            <ServerLine />
            <CredentialsFields login={login} />
            {/* The button that the Enter key needs. The one that shows is below. */}
            <button type="submit" hidden />
          </form>

          {!currentServer && <QrLogin passkey={passkey} />}
        </div>
      </ModalBody>

      <ModalActionBar
        actionsFullWidth={false}
        leading={<TextButton variant="secondary" text={intl.string(t.BACK)} onClick={goBack} />}
        actions={[
          { variant: 'primary', text: intl.string(t.CONTINUE), loading: login.isLoggingIn, onClick: login.logIn },
        ]}
      />
    </BaseModal>
  );
};
