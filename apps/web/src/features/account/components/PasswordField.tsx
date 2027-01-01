import { intl, t } from '@discord-react/intl';
import { TextInput, type TextInputProps } from 'discord-mana';

export type PasswordFieldProps = Omit<TextInputProps, 'type' | 'revealable'>;

export const PasswordField = (props: PasswordFieldProps) => (
  <TextInput
    label={intl.string(t.FORM_LABEL_PASSWORD)}
    autoComplete="current-password"
    {...props}
    type="password"
    revealable
  />
);
