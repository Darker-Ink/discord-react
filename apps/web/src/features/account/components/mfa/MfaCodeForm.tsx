import { useState } from 'react';
import { TextInput, type TextInputProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { ModalForm } from '@/features/account/components/form/ModalForm';
import { useFocusWhen } from '@/features/account/hooks/useFocusWhen';
import type { MfaMethodType } from '@/features/account/lib/mfa';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

type TypedMethod = Exclude<MfaMethodType, 'webauthn' | 'sms'>;

interface CodeKind {
  /** The shortest answer that can be right. */
  minLength: number;

  field: TextInputProps;

  /** What people type that Discord doesn't want. */
  clean?: (value: string) => string;
}

const CODE_KINDS: Record<TypedMethod, CodeKind> = {
  totp: {
    minLength: 6,
    clean: (value) => value.replace(/\s/g, ''),
    field: {
      label: 'Enter Discord Auth Code',
      placeholder: '6-digit authentication code',
      maxLength: 7,
      inputMode: 'numeric',
      autoComplete: 'one-time-code',
    },
  },

  backup: {
    minLength: 8,
    clean: (value) => value.replace(/[\s-]/g, ''),
    field: { label: 'Enter Discord Backup Code', placeholder: '8-digit backup code', maxLength: 11 },
  },

  password: {
    minLength: 1,
    field: { label: 'Password', type: 'password', revealable: true, autoComplete: 'current-password' },
  },
};

interface MfaCodeFormProps extends MfaStepProps {
  method: TypedMethod;
}

/** Answers with something typed: a code from an app, a backup code or the password. */
export const MfaCodeForm = ({ method, isReady, onAnswer, ...step }: MfaCodeFormProps) => {
  const { minLength, field, clean } = CODE_KINDS[method];

  const [value, setValue] = useState('');
  const inputRef = useFocusWhen(isReady);

  const answer = clean ? clean(value) : value;
  const canSubmit = answer.length >= minLength;

  const { submit, isPending, error } = useSubmit(() => onAnswer({ type: method, data: answer }));

  return (
    <ModalForm canSubmit={canSubmit} onSubmit={submit}>
      <MfaStep {...step} action={{ text: 'Confirm', type: 'submit', disabled: !canSubmit, loading: isPending }}>
        <TextInput
          {...field}
          inputRef={inputRef}
          value={value}
          error={error}
          disabled={isPending}
          spellCheck={false}
          onChange={setValue}
        />
      </MfaStep>
    </ModalForm>
  );
};
