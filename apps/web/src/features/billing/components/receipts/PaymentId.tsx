import { intl, t } from '@discord/i18n';
import { Clickable, Tooltip } from 'discord-mana';
import { useState } from 'react';

/** Copies the ID of a payment, which support asks for. */
export const PaymentId = ({ id }: { id: string }) => {
  const [isCopied, setCopied] = useState(false);

  const copy = () => void navigator.clipboard.writeText(id).then(() => setCopied(true));

  return (
    <Tooltip text={intl.string(isCopied ? t.BILLING_PAYMENT_ID_COPIED : t.BILLING_PAYMENT_ID_COPY)}>
      <Clickable onClick={copy} onMouseEnter={() => setCopied(false)}>
        {id}
      </Clickable>
    </Tooltip>
  );
};
