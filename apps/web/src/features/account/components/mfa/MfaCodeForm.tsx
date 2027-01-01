import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { TextInput, type TextInputProps } from 'discord-mana';
import { useSubmit, ModalForm } from '@/features/modals';
import { useFocusWhen } from '@/features/account/hooks/useFocusWhen';
import type { MfaMethodType } from '@/features/account/lib/mfa';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

type TypedMethod = Exclude<MfaMethodType, 'webauthn' | 'sms'>;

interface CodeKind {
  /** The shortest answer that can be right. */
  minLength: number;

  field: TextInputProps;

  /** The most that fits, without the spaces of a pasted code. */
  maxLength?: number;
}

const CODE_KINDS: Record<TypedMethod, CodeKind> = {
  totp: {
    minLength: 6,
    maxLength: 6,
    field: {
      label: 'Enter Discord Auth Code',
      placeholder: '6-digit authentication code',
      inputMode: 'numeric',
      autoComplete: 'one-time-code',
    },
  },

  backup: {
    minLength: 8,
    maxLength: 11,
    field: { label: intl.string(t.TWO_FA_ENTER_BACKUP_LABEL), placeholder: intl.string(t.TWO_FA_BACKUP_CODE) },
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
  const { minLength, maxLength, field } = CODE_KINDS[method];

  const [value, setValue] = useState('');
  const inputRef = useFocusWhen(isReady);

  const canSubmit = value.length >= minLength;

  const handleChange = (typed: string) => {
    setValue(maxLength ? typed.replace(/\s/g, '').slice(0, maxLength) : typed);
  };

  const { submit, isPending, error } = useSubmit(() => {
    return onAnswer({ type: method, data: method === 'backup' ? value.replaceAll('-', '') : value });
  });

  return (
    <ModalForm canSubmit={canSubmit} onSubmit={submit}>
      <MfaStep
        {...step}
        action={{ text: intl.string(t.CONFIRM), type: 'submit', disabled: !canSubmit, loading: isPending }}
        error={error}
      >
        <TextInput
          {...field}
          minLength={minLength > 1 ? minLength : undefined}
          inputRef={inputRef}
          value={value}
          disabled={isPending}
          spellCheck={false}
          onChange={handleChange}
        />
      </MfaStep>
    </ModalForm>
  );
};
