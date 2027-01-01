import { intl, t } from '@discord/i18n';
import { useEffect, useState } from 'react';
import { ButtonColors, CopyInput, type CopyInputProps } from 'discord-mana';

const COPIED_DURATION = 1000;

type PassedProps = 'value' | 'placeholder' | 'disabled' | 'autoFocus' | 'hideMessage' | 'buttonColor';

export interface CopyFieldProps extends Pick<CopyInputProps, PassedProps> {
  /** What the button says once it's copied. */
  copiedText?: string;
}

/** Text with a button that copies it, and says so for a second. */
export const CopyField = ({ copiedText = intl.string(t.COPIED), ...props }: CopyFieldProps) => {
  const [isCopied, setCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) {
      return;
    }

    const timeout = setTimeout(() => setCopied(false), COPIED_DURATION);

    return () => clearTimeout(timeout);
  }, [isCopied]);

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
  };

  return (
    <CopyInput
      buttonColor={ButtonColors.BRAND}
      {...props}
      text={isCopied ? copiedText : intl.string(t.COPY)}
      mode={isCopied ? 'success' : 'default'}
      onCopy={(text) => void copy(text)}
    />
  );
};
