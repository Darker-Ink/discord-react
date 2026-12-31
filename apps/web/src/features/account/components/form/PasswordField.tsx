import { TextInput, type TextInputProps } from 'discord-mana';

export type PasswordFieldProps = Omit<TextInputProps, 'type' | 'revealable'>;

export const PasswordField = (props: PasswordFieldProps) => (
  <TextInput label="Password" autoComplete="current-password" {...props} type="password" revealable />
);
