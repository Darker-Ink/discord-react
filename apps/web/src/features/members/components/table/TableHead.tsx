import { MemberSort, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Checkbox, Clickable, Tooltip } from 'discord-mana';
import { DateMenu } from '@/features/members/components/menus/DateMenu';
import { JoinMethodMenu } from '@/features/members/components/menus/JoinMethodMenu';
import { RolesFilterMenu } from '@/features/members/components/menus/RolesFilterMenu';
import { hasSignalFilter, SignalsMenu } from '@/features/members/components/menus/SignalsMenu';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { useSelectPage } from '@/features/members/hooks/useSelectPage';
import { useTableRights } from '@/features/members/hooks/useTableRights';
import { client } from '@/shared/lib/client';
import columns from './columns.module.css';
import { HeaderCell } from './HeaderCell';
import styles from './TableHead.module.css';

interface TableHeadProps {
  guild: Guild;

  /** The people on the open page. */
  userIds: string[];
}

/** The names of the columns, with what limits who's in the table. */
export const TableHead = ({ guild, userIds }: TableHeadProps) => {
  const { filters, sort } = useMemberSearch(guild.id);
  const { canSeeOrigins, canSelect } = useTableRights(guild.id);
  const { canSelectAny, isEveryoneSelected, toggleAll } = useSelectPage(guild.id, userIds);
  const { joined, registered, joinSource, inviteCode, roleIds } = filters;

  const renderDateCell = (label: string, key: 'joined' | 'registered', isSorted: boolean) => {
    const range = filters[key];

    return (
      <HeaderCell
        label={label}
        className={columns.narrow}
        isFiltered={range.after !== null || range.before !== null}
        isSorted={isSorted}
        renderMenu={
          canSeeOrigins
            ? (onClose) => (
                <DateMenu
                  id={key}
                  range={key === 'joined' ? joined : registered}
                  onChange={(next) => void client.memberSearch.setFilters(guild.id, { [key]: next })}
                  onClose={onClose}
                />
              )
            : undefined
        }
      />
    );
  };

  return (
    <thead>
      <tr className={styles.row}>
        {canSelect && (
          <th className={clsx(styles.all, columns.checkbox)}>
            <Tooltip shouldShow={!canSelectAny} text={intl.string(t.MEMBER_SAFETY_CANNOT_SELECT_ALL)}>
              <Clickable onClick={toggleAll}>
                <Checkbox displayOnly usageVariant="indicator" checked={isEveryoneSelected} disabled={!canSelectAny} />
              </Clickable>
            </Tooltip>
          </th>
        )}

        <HeaderCell label={intl.string(t.MEMBER_SAFETY_TABLE_HEADER_NAME)} />

        {renderDateCell(
          intl.string(t.MEMBER_SAFETY_TABLE_HEADER_JOINED_AT),
          'joined',
          sort === MemberSort.OldestInGuild,
        )}

        {renderDateCell(
          intl.string(t.MEMBER_SAFETY_TABLE_HEADER_ACCOUNT_AGE),
          'registered',
          sort === MemberSort.NewestOnDiscord || sort === MemberSort.OldestOnDiscord,
        )}

        {canSeeOrigins && (
          <HeaderCell
            label={intl.string(t.MEMBER_SAFETY_TABLE_HEADER_JOIN_METHOD)}
            className={columns.narrow}
            isFiltered={joinSource !== null || inviteCode !== null}
            renderMenu={(onClose) => <JoinMethodMenu guild={guild} onClose={onClose} />}
          />
        )}

        <HeaderCell
          label={intl.string(t.MEMBER_SAFETY_TABLE_HEADER_ROLES)}
          className={columns.medium}
          isFiltered={roleIds.length > 0}
          renderMenu={(onClose) => <RolesFilterMenu guild={guild} onClose={onClose} />}
        />

        <HeaderCell
          label={intl.string(t.MEMBER_SAFETY_TABLE_HEADER_FLAGS)}
          tooltip={intl.string(t.MEMBER_SAFETY_SIGNALS_DESCRIPTION)}
          className={columns.narrow}
          isFiltered={hasSignalFilter(filters)}
          renderMenu={(onClose) => <SignalsMenu guildId={guild.id} onClose={onClose} />}
        />

        <HeaderCell label="" className={columns.narrow} />
      </tr>
    </thead>
  );
};
