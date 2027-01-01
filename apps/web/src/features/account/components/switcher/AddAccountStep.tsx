import { intl, t } from '@discord-react/intl';
import { BaseModal, ModalActionBar, ModalBody, ModalHeader, Text, type ModalRenderProps } from 'discord-mana';
import { MfaCheck } from '@/features/account/components/mfa/MfaCheck';
import { PhoneCodeStep, RESTORABLE_TEXTS, type Login } from '@/features/auth';

interface AddAccountStepProps extends ModalRenderProps {
  step: Exclude<Login['step'], { name: 'credentials' }>;
  login: Login;
}

/** What can come between the credentials and the other account. */
export const AddAccountStep = ({ step, login, ...props }: AddAccountStepProps) => {
  if (step.name === 'phone-verification' || step.name === 'password-reset') {
    return (
      <BaseModal {...props} aria-label={intl.string(t.MULTI_ACCOUNT_LOGIN_TITLE)}>
        <ModalBody>
          <PhoneCodeStep step={step.name} login={login} />
        </ModalBody>
      </BaseModal>
    );
  }

  switch (step.name) {
    case 'mfa':
      return (
        <BaseModal {...props} size="sm" aria-label={intl.string(t.MFA_V2_HEADER)}>
          <MfaCheck
            challenge={step.challenge}
            onAnswer={(answer) => login.verifyMfa(answer, step.challenge)}
            onClose={login.startOver}
          />
        </BaseModal>
      );

    default: {
      const { title, description } = RESTORABLE_TEXTS[step.name];

      return (
        <BaseModal {...props}>
          <ModalHeader title={intl.string(title)} subtitle={intl.string(description)} />

          <ModalActionBar
            actionsFullWidth={false}
            leading={
              <Text variant="body-md/normal" color="text-subtle">
                {intl.format(t.ACCOUNT_SCHEDULED_FOR_DELETION_CANCEL, { onClick: login.restoreAccount })}
              </Text>
            }
            actions={[{ variant: 'primary', text: intl.string(t._RETURN_TO_LOGIN), onClick: login.startOver }]}
          />
        </BaseModal>
      );
    }
  }
};
