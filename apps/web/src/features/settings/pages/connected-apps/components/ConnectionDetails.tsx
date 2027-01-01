import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Badge, Text } from 'discord-mana';
import { getDetails } from '@/features/settings/pages/connected-apps/lib/details';
import { helpArticle } from '@/shared/lib/helpArticle';
import { ConnectionDetail } from './ConnectionDetail';
import { RefreshButton } from './RefreshButton';
import styles from './ConnectionDetails.module.css';

const HELP_ARTICLE = '8063233404823';

interface ConnectionDetailsProps {
  account: ConnectedAccount;

  /** Offers to get them when there are none. */
  isMissingHinted: boolean;
}

const formatDay = (date: string) => {
  const day = new Date(date);

  return Number.isNaN(day.getTime())
    ? undefined
    : intl.data.formatDate(day, { month: 'short', day: 'numeric', year: 'numeric' });
};

/** What the service says about the account, like how old it is. */
export const ConnectionDetails = ({ account, isMissingHinted }: ConnectionDetailsProps) => {
  const metadata = account.metadata ?? {};
  const details = getDetails(account.type, metadata);
  const memberSince = metadata.created_at && formatDay(metadata.created_at);
  const isEmpty = details.length === 0 && !memberSince;

  if (isEmpty && !isMissingHinted) {
    return null;
  }

  return (
    <div className={styles.details}>
      {details.map((detail) => (
        <ConnectionDetail key={detail.field} detail={detail} value={metadata[detail.field] ?? ''} />
      ))}

      {memberSince && (
        <Text variant="body-xs/normal" color="text-subtle" className={styles.memberSince}>
          {intl.format(t.CONNECTIONS_PROFILE_MEMBER_SINCE, { date: memberSince })}
        </Text>
      )}

      {isEmpty && (
        <>
          <div className={styles.badge}>
            <Badge type="new" variant="primary" />
          </div>

          <Text variant="body-xs/normal" className={styles.hint}>
            {intl.format(t.CONNECTED_ACCOUNT_ADD_DETAILS_DESCRIPTION, { helpdeskUrl: helpArticle(HELP_ARTICLE) })}
          </Text>
        </>
      )}

      <RefreshButton account={account} label={intl.string(isEmpty ? t.CONNECTED_ACCOUNT_ADD_DETAILS : t.REFRESH)} />
    </div>
  );
};
