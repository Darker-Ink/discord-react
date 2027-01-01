import { intl, t } from '@discord/i18n';
import { InlineNotice } from 'discord-mana';
import { openDiscord } from '@/features/billing/lib/openDiscord';

interface BillingNoticeProps {
  /** The same page on Discord. */
  url: string;
}

/** Says where payments can be managed, because this client only shows them. */
export const BillingNotice = ({ url }: BillingNoticeProps) => (
  <InlineNotice
    type="warning"
    title={intl.string(t.CLIENT_BILLING_NOTICE_TITLE)}
    message={intl.string(t.CLIENT_BILLING_NOTICE)}
    role="none"
    action={{ text: intl.string(t.CLIENT_BILLING_NOTICE_ACTION), onClick: () => openDiscord(url) }}
  />
);
