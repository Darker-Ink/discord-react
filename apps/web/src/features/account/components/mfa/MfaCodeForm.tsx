import { useState } from 'react';
import { intl, t, type PlainMessage } from '@discord-react/intl';
import { TextInput, type TextInputProps } from 'discord-mana';
import { showAnswer, useSubmit, ModalForm } from '@/features/modals';
import { useFocusWhen } from '@/features/account/hooks/useFocusWhen';
import type { MfaMethodType } from '@/features/account/lib/mfa';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

type TypedMethod = Exclude<MfaMethodType, 'webauthn' | 'sms'>;

interface CodeKind {
  /** The shortest answer that can be right. */
  minLength: number;

  label: PlainMessage;
  placeholder?: PlainMessage;
  field?: TextInputProps;

  /** The most that fits, without the spaces of a pasted code. */
  maxLength?: number;
}

const CODE_KINDS: Record<TypedMethod, CodeKind> = {
  totp: {
    minLength: 6,
    maxLength: 6,
    label: t.TWO_FA_ENTER_TOKEN_NO_BACKUP_LABEL,
    placeholder: t.TWO_FA_AUTH_CODE_NO_BACKUP,
    field: { inputMode: 'numeric', autoComplete: 'one-time-code' },
  },

  backup: {
    minLength: 8,
    maxLength: 11,
    label: t.TWO_FA_ENTER_BACKUP_LABEL,
    placeholder: t.TWO_FA_BACKUP_CODE,
  },

  password: {
    minLength: 1,
    label: t.FORM_LABEL_PASSWORD,
    field: { type: 'password', revealable: true, autoComplete: 'current-password' },
  },
};

interface MfaCodeFormProps extends MfaStepProps {
  method: TypedMethod;
}

/** Answers with something typed: a code from an app, a backup code or the password. */
export const MfaCodeForm = ({ method, isReady, onAnswer, ...step }: MfaCodeFormProps) => {
  const { minLength, maxLength, label, placeholder, field } = CODE_KINDS[method];

  const [value, setValue] = useState('');
  const inputRef = useFocusWhen(isReady);

  const canSubmit = value.length >= minLength;

  const { submit, isPending, error, clearError } = useSubmit(
    showAnswer(() => onAnswer({ type: method, data: method === 'backup' ? value.replaceAll('-', '') : value })),
  );

  const handleChange = (typed: string) => {
    setValue(maxLength ? typed.replace(/\s/g, '').slice(0, maxLength) : typed);

    if (method === 'backup') {
      clearError();
    }
  };

  return (
    <ModalForm canSubmit={canSubmit} onSubmit={submit}>
      <MfaStep
        {...step}
        action={{ text: intl.string(t.CONFIRM), type: 'submit', disabled: !canSubmit, loading: isPending }}
        error={error}
      >
        <TextInput
          {...field}
          label={intl.string(label)}
          placeholder={placeholder && intl.string(placeholder)}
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
