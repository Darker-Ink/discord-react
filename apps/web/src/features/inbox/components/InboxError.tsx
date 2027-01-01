import { intl, t } from '@discord/i18n';
import { InboxIcon } from 'discord-mana';
import { EmptyInbox } from './EmptyInbox';

export const InboxError = () => (
  <EmptyInbox icon={InboxIcon} title={intl.string(t.INBOX_ERROR_TITLE)} isError>
    {intl.string(t.INBOX_ERROR_BODY)}
  </EmptyInbox>
);
