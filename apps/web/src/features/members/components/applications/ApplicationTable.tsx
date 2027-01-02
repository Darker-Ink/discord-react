import { getJoinRequestId, type Guild, type JoinRequestStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, ArrowSmallDownIcon, ArrowSmallUpIcon, Clickable, Text } from 'discord-mana';
import type { useApplications } from '@/features/members/hooks/useApplications';
import { isAnswered, setOldestFirst, useApplicationsView } from '@/features/members/lib/applications';
import { ApplicationRow } from './ApplicationRow';
import styles from './ApplicationTable.module.css';
import { LoadingRows } from './LoadingRows';
import { NoApplications } from './NoApplications';

interface ApplicationTableProps extends ReturnType<typeof useApplications> {
  guild: Guild;
  status: JoinRequestStatus;
}

/** The people who applied, with one status. */
export const ApplicationTable = ({ guild, status, requests, isLoading }: ApplicationTableProps) => {
  const { isOldestFirst = false } = useApplicationsView(guild.id);
  const Arrow = isOldestFirst ? ArrowSmallUpIcon : ArrowSmallDownIcon;

  const dateLabel = isAnswered(status)
    ? t.MEMBER_SAFETY_TABLE_HEADER_REVIEWED_AT
    : t.MEMBER_SAFETY_TABLE_HEADER_APPLIED_AT;

  const renderLabel = (label: string) => (
    <Text variant="body-sm/medium" color="interactive-text-default">
      {label}
    </Text>
  );

  return (
    <div className={styles.box}>
      <AdvancedScrollerThin className={styles.scroller} orientation="horizontal">
        <table className={styles.table}>
          <thead>
            <tr className={styles.head}>
              <th>{renderLabel(intl.string(t.MEMBER_SAFETY_TABLE_HEADER_NAME))}</th>

              <th className={styles.date}>
                <Clickable className={styles.sort} onClick={() => setOldestFirst(guild.id, !isOldestFirst)}>
                  {renderLabel(intl.string(dateLabel))}
                  <Arrow className={styles.arrow} size="md" color="currentColor" />
                </Clickable>
              </th>

              <th className={styles.more} />
            </tr>
          </thead>

          <tbody>
            {requests.map((request) => (
              <ApplicationRow key={getJoinRequestId(request)} guild={guild} request={request} />
            ))}

            {isLoading && <LoadingRows />}

            {requests.length === 0 && !isLoading && (
              <tr>
                <td colSpan={3}>
                  <NoApplications status={status} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </AdvancedScrollerThin>
    </div>
  );
};
