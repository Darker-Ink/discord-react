import { TextInput, type TextInputProps } from 'discord-mana';

const MAX_LENGTH = 25;

type VanityUrlFieldProps = Pick<TextInputProps, 'value' | 'error' | 'disabled' | 'autoFocus'> & {
  onChange: (value: string) => void;
};

/** The end of a server's own invite link. */
export const VanityUrlField = ({ onChange, ...props }: VanityUrlFieldProps) => (
  <TextInput
    {...props}
    leading="discord.gg/"
    maxLength={MAX_LENGTH}
    onChange={(value) => onChange(value.replaceAll(' ', '-'))}
  />
);
