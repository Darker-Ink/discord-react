import { intl, t, type PlainMessage } from '@discord-react/intl';
import { TextInput, type TextColor } from 'discord-mana';
import { useState } from 'react';
import { useUsernameStatus } from '@/features/auth/hooks/useUsernameStatus';
import { useUsernameSuggestion } from '@/features/auth/hooks/useUsernameSuggestion';
import type { UsernameStatus } from '@/features/auth/lib/usernameStatus';
import { FieldHint } from './FieldHint';

const HINTS: Record<UsernameStatus, { text: PlainMessage; color: TextColor }> = {
  unknown: { text: t.POMELO_EXISTING_FLOW_ERROR_INVALID, color: 'text-default' },
  available: { text: t.POMELO_EXISTING_FLOW_AVAILABLE, color: 'text-feedback-positive' },
  taken: { text: t.POMELO_EXISTING_FLOW_ERROR_UNAVAILABLE, color: 'text-feedback-critical' },
};

interface UsernameFieldProps {
  value: string;

  /** Discord makes a suggestion from it. */
  displayName: string;

  error?: string;
  onChange: (username: string) => void;
}

export const UsernameField = ({ value, displayName, error, onChange }: UsernameFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const status = useUsernameStatus(value);
  const suggestion = useUsernameSuggestion(displayName, isFocused);
  const { text, color } = HINTS[status];

  return (
    <div
      onFocus={() => setIsFocused(true)}
      onBlur={({ currentTarget, relatedTarget }) => setIsFocused(currentTarget.contains(relatedTarget))}
    >
      <TextInput
        label={intl.string(t.FORM_LABEL_USERNAME)}
        name="username"
        value={value}
        error={error}
        autoComplete="off"
        required
        onChange={(username) => onChange(username.toLocaleLowerCase())}
      />

      <FieldHint isShown={isFocused || status === 'taken'} color={color}>
        {value === '' && suggestion
          ? intl.format(t.UU_REGISTER_SUGGESTION, { suggestion, nameOnClick: () => onChange(suggestion) })
          : intl.string(text)}
      </FieldHint>
    </div>
  );
};
