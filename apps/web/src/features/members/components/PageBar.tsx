import { intl, t } from '@discord/i18n';
import { Select, Text, Tooltip } from 'discord-mana';
import { useTransition } from 'react';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { Pagination } from '@/shared/components/Pagination';
import { client } from '@/shared/lib/client';
import styles from './PageBar.module.css';

const PAGE_SIZES = [12, 25, 50, 100];
const LINK_COUNT = 7;

/** How many people are in the table, and its pages. */
export const PageBar = ({ guildId }: { guildId: string }) => {
  const { page, pageSize, total, status } = useMemberSearch(guildId);
  const [, startTransition] = useTransition();
  const isLoading = status === 'loading';
  const count = isLoading ? '...' : total.toLocaleString(intl.currentLocale);
  const label = intl.formatToPlainString(t.MEMBER_SAFETY_TABLE_PAGINATION_LABEL, { count });

  return (
    <div className={styles.bar}>
      <div className={styles.size}>
        {total > PAGE_SIZES[0] ? (
          <>
            <Text variant="body-md/normal" color="text-muted">
              {intl.string(t.MEMBER_SAFETY_TABLE_PAGINATION_PRE_LABEL)}
            </Text>

            <div className={styles.select}>
              <Select
                hideLabel
                fullWidth
                selectionMode="single"
                label={label}
                options={PAGE_SIZES.map((size) => ({
                  id: `${size}`,
                  value: size,
                  label: size.toLocaleString(intl.currentLocale),
                }))}
                value={pageSize}
                onSelectionChange={(size) => {
                  if (!size) {
                    return;
                  }

                  startTransition(() => void client.memberSearch.setPageSize(guildId, size));
                }}
              />
            </div>

            <Tooltip shouldShow={isLoading} text={intl.string(t.LOADING)}>
              <Text variant="body-md/normal" color="text-muted">
                {label}
              </Text>
            </Tooltip>
          </>
        ) : (
          <Text variant="body-md/normal" color="text-muted">
            {intl.format(t.MEMBER_SAFETY_TABLE_PAGINATION_NO_PAGE_NUMBERS_LABEL, { count: total })}
          </Text>
        )}
      </div>

      <Pagination
        hidesLast
        className={styles.pages}
        page={page - 1}
        count={Math.ceil(total / pageSize)}
        limit={LINK_COUNT}
        onChange={(next) => startTransition(() => void client.memberSearch.setPage(guildId, next + 1))}
      />
    </div>
  );
};
