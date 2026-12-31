import { TextArea, type TextAreaProps } from 'discord-mana';

/** Discord's limit for the X-Audit-Log-Reason header. */
const MAX_LENGTH = 512;

export interface ReasonFieldProps extends Omit<TextAreaProps, 'value' | 'onChange' | 'maxLength'> {
  value: string;
  onChange: (value: string) => void;
}

/** The reason for a moderation action, which ends up in the server's audit log. */
export const ReasonField = ({ onChange, ...props }: ReasonFieldProps) => (
  <TextArea label="Reason" rows={2} {...props} maxLength={MAX_LENGTH} onChange={(value) => onChange(value)} />
);
