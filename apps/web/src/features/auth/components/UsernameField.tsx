import { Anchor, TextInput, type TextColor } from 'discord-mana';
import { useState } from 'react';
import { useUsernameStatus } from '@/features/auth/hooks/useUsernameStatus';
import { useUsernameSuggestion } from '@/features/auth/hooks/useUsernameSuggestion';
import type { UsernameStatus } from '@/features/auth/lib/usernameStatus';
import { FieldHint } from './FieldHint';

const RULES = 'Please only use numbers, letters, underscores _ , or periods.';

const HINTS: Record<UsernameStatus, { text: string; color: TextColor }> = {
  unknown: { text: RULES, color: 'text-default' },
  available: { text: 'Username is available. Nice!', color: 'text-feedback-positive' },

  taken: {
    text: 'Username is unavailable. Try adding numbers, letters, underscores _ , or periods.',
    color: 'text-feedback-critical',
  },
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
        label="Username"
        name="username"
        value={value}
        error={error}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        required
        onChange={(username) => onChange(username.toLowerCase())}
      />

      <FieldHint isShown={isFocused || status === 'taken'} color={color}>
        {value === '' && suggestion ? (
          <>
            Here is a suggestion: <Anchor onClick={() => onChange(suggestion)}>{suggestion}</Anchor>
          </>
        ) : (
          text
        )}
      </FieldHint>
    </div>
  );
};
