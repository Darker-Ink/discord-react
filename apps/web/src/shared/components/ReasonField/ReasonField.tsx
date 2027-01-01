import { MaxLength } from '@discord/core';
import { TextArea, type TextAreaProps } from 'discord-mana';

export interface ReasonFieldProps extends Omit<TextAreaProps, 'value' | 'onChange' | 'maxLength'> {
  value: string;
  onChange: (value: string) => void;
}

/** The reason for a moderation action, which ends up in the server's audit log. */
export const ReasonField = ({ onChange, ...props }: ReasonFieldProps) => (
  <TextArea rows={2} {...props} maxLength={MaxLength.Reason} onChange={(value) => onChange(value)} />
);
