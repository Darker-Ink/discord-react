import { useState } from 'react';
import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MultiStepModal, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormError, ModalForm, useFormSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { DomainProof, type ProofMethod } from './DomainProof';

const MAX_DOMAIN_LENGTH = 253;

type Step = 'domain' | 'proof';

export interface ConnectDomainModalProps extends ModalRenderProps {
  initialStep?: Step;
}

/** The answer when the domain doesn't have the proof on it yet. */
const getProof = (error: unknown) => {
  return error instanceof APIError ? (error.body.proof as string | undefined) : undefined;
};

export const ConnectDomainModal = ({ initialStep = 'domain', ...props }: ConnectDomainModalProps) => {
  const [step, setStep] = useState<string>(initialStep);
  const [typed, setTyped] = useState('');
  const [proof, setProof] = useState('');
  const [method, setMethod] = useState<ProofMethod>('dns');

  const domain = typed.trim();

  const connecting = useFormSubmit(async () => {
    if (!domain) {
      const problem = intl.string(t.FORM_REQUIRED_ERROR);

      throw new FormError(problem, { domain: problem });
    }

    try {
      await client.connections.connectDomain(domain);
      props.onClose();
    } catch (error) {
      const newProof = getProof(error);

      if (!newProof) {
        throw error;
      }

      setProof(newProof);
      setStep('proof');
    }
  });

  const verifying = useFormSubmit(() => client.connections.connectDomain(domain), props.onClose);
  const verifyError = verifying.fieldErrors.domain ?? verifying.error;

  const switchMethod = () => {
    setMethod(method === 'dns' ? 'https' : 'dns');
    verifying.clearErrors();
  };

  return (
    <ModalForm noValidate onSubmit={step === 'domain' ? connecting.submit : verifying.submit}>
      <MultiStepModal
        {...props}
        currentStepKey={step}
        onStepChange={setStep}
        steps={[
          {
            stepKey: 'domain',
            modalProps: {
              title: intl.string(t.DOMAIN_VERIFICATION_HEADER),
              subtitle: intl.string(t.DOMAIN_VERIFICATION_DESCRIPTION),
            },
            body: (
              <TextInput
                label={intl.string(t.DOMAIN_VERIFICATION_LABEL)}
                required
                autoFocus
                placeholder="example.com"
                maxLength={MAX_DOMAIN_LENGTH}
                value={typed}
                error={connecting.fieldErrors.domain ?? connecting.error}
                disabled={connecting.isPending}
                onChange={setTyped}
              />
            ),
            nextButtonProps: {
              text: intl.string(t.NEXT),
              type: 'submit',
              loading: connecting.isPending,
              autoFocus: false,
              onClick: undefined,
            },
          },
          {
            stepKey: 'proof',
            modalProps: {
              title: intl.string(t.DOMAIN_VERIFICATION_HEADER),
              notice: verifyError ? { message: verifyError, type: 'critical', role: 'alert' } : undefined,
            },
            body: <DomainProof domain={domain} proof={proof} method={method} />,
            secondaryActionButtonProps: {
              text: intl.string(method === 'dns' ? t.DOMAIN_VERIFICATION_USE_HTTP : t.DOMAIN_VERIFICATION_USE_DNS),
              onClick: switchMethod,
            },
            nextButtonProps: {
              text: intl.string(t.VERIFY),
              type: 'submit',
              loading: verifying.isPending,
              onClick: undefined,
            },
          },
        ]}
      />
    </ModalForm>
  );
};
