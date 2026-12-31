import { useState } from 'react';
import { MultiStepModal, TextInput, type ModalRenderProps } from 'discord-mana';
import { ModalForm } from '@/features/account/components/form/ModalForm';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { connectDomain } from '@/features/account/lib/connections';
import { FormError } from '@/features/account/lib/FormError';
import { DomainProof, type ProofMethod } from './DomainProof';

const TITLE = 'Connect your Domain';
const MAX_DOMAIN_LENGTH = 253;

type Step = 'domain' | 'proof';

export interface ConnectDomainModalProps extends ModalRenderProps {
  initialStep?: Step;
}

/** The answer when the domain doesn't have the proof on it yet. */
const getProof = (error: unknown) => {
  return error instanceof FormError ? (error.data as { proof?: string } | undefined)?.proof : undefined;
};

export const ConnectDomainModal = ({ initialStep = 'domain', ...props }: ConnectDomainModalProps) => {
  const [step, setStep] = useState<string>(initialStep);
  const [typed, setTyped] = useState('');
  const [proof, setProof] = useState('');
  const [method, setMethod] = useState<ProofMethod>('dns');

  const domain = typed.trim();

  const connecting = useFormSubmit(async () => {
    try {
      await connectDomain(domain);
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

  const verifying = useFormSubmit(() => connectDomain(domain), props.onClose);
  const verifyError = verifying.fieldErrors.domain ?? verifying.error;
  const canConnect = domain !== '';

  return (
    <ModalForm canSubmit={canConnect} onSubmit={step === 'domain' ? connecting.submit : verifying.submit}>
      <MultiStepModal
        {...props}
        currentStepKey={step}
        onStepChange={setStep}
        steps={[
          {
            stepKey: 'domain',
            modalProps: {
              title: TITLE,
              subtitle: 'Verify ownership of your domain and show it off on your profile!',
            },
            body: (
              <TextInput
                label="Domain"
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
              text: 'Next',
              type: 'submit',
              disabled: !canConnect,
              loading: connecting.isPending,
              autoFocus: false,
              onClick: undefined,
            },
          },
          {
            stepKey: 'proof',
            modalProps: {
              title: TITLE,
              notice: verifyError ? { message: verifyError, type: 'critical', role: 'alert' } : undefined,
            },
            body: <DomainProof domain={domain} proof={proof} method={method} />,
            secondaryActionButtonProps: {
              text: method === 'dns' ? 'Verify using HTTPS' : 'Verify using DNS',
              onClick: () => setMethod(method === 'dns' ? 'https' : 'dns'),
            },
            nextButtonProps: { text: 'Verify', type: 'submit', loading: verifying.isPending, onClick: undefined },
          },
        ]}
      />
    </ModalForm>
  );
};
