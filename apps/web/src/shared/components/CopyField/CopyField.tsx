import { intl, t } from '@discord/i18n';
import { useEffect, useState } from 'react';
import { ButtonColors, CopyInput, type CopyInputProps } from 'discord-mana';

const COPIED_DURATION = 1000;

export type CopyFieldProps = Pick<CopyInputProps, 'value' | 'placeholder' | 'disabled' | 'autoFocus' | 'hideMessage'>;

/** Text with a button that copies it, and says so for a second. */
export const CopyField = (props: CopyFieldProps) => {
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
      {...props}
      text={intl.string(isCopied ? t.COPIED : t.COPY)}
      mode={isCopied ? 'success' : 'default'}
      buttonColor={ButtonColors.BRAND}
      onCopy={(text) => void copy(text)}
    />
  );
};
