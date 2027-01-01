import { intl, t } from '@discord/i18n';
import { useEffect, useState } from 'react';
import { ButtonColors, CopyInput, type CopyInputProps } from 'discord-mana';

const COPIED_DURATION = 1000;

type PassedProps = 'value' | 'placeholder' | 'disabled' | 'autoFocus' | 'hideMessage' | 'buttonColor';

export type CopyFieldProps = Pick<CopyInputProps, PassedProps>;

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
      buttonColor={ButtonColors.BRAND}
      {...props}
      text={intl.string(isCopied ? t.COPIED : t.COPY)}
      mode={isCopied ? 'success' : 'default'}
      onCopy={(text) => void copy(text)}
    />
  );
};
