import { getSnowflakeTime, MemberSort, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Checkbox, Clickable, MoreVerticalIcon, Tooltip } from 'discord-mana';
import type { MouseEvent } from 'react';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { canPickMember } from '@/features/members/hooks/useSelectPage';
import { useTableRights } from '@/features/members/hooks/useTableRights';
import { selectMembers, unselectMember, useSelection } from '@/features/members/lib/selection';
import { getJoinedText, getRegisteredText } from '@/features/members/lib/timeSince';
import { openModView, useModView } from '@/features/mod-view';
import { ModerationMenu } from '@/features/user-menu';
import { openFullProfile } from '@/features/user-profile';
import { JoinMethod } from '@/shared/components/JoinMethod';
import { ModViewIcon } from '@/shared/components/ModViewIcon';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import columns from './columns.module.css';
import { DateCell } from './DateCell';
import styles from './MemberRow.module.css';
import { NameCell } from './NameCell';
import { RolesCell } from './RolesCell';
import { SignalsCell } from './SignalsCell';
import { useFlash } from './useFlash';

const ICON_SIZE = 18;

interface MemberRowProps {
  guild: Guild;
  userId: string;

  /** With less space, for the settings. */
  isCompact: boolean;

  hasLongDates: boolean;
}

const stop = (action: () => void) => (event: MouseEvent<HTMLElement>) => {
  event.preventDefault();
  event.stopPropagation();

  // Clicks in a menu of the row arrive here too.
  if (event.currentTarget.contains(event.target as Node)) {
    action();
  }
};

export const MemberRow = ({ guild, userId, isCompact, hasLongDates }: MemberRowProps) => {
  const user = useUser(userId);
  const member = useMember(guild.id, userId);
  const { sort } = useMemberSearch(guild.id);
  const { canSeeOrigins, canSelect } = useTableRights(guild.id);
  const isPicked = useSelection(guild.id).has(userId);
  const isOpen = useModView(guild.id)?.userId === userId;
  const flashRef = useFlash<HTMLTableRowElement>(member);
  const canPick = canPickMember(guild.id, userId);

  const { openContextMenu, contextMenu } = useContextMenu(
    ({ onClose }) => user && <ModerationMenu user={user} guildId={guild.id} onClose={onClose} />,
  );

  if (!user || !member) {
    return null;
  }

  const cell = (width: string) => clsx(width, isCompact && styles.compact);

  const toggle = () => {
    if (!canPick) {
      return;
    }

    if (isPicked) {
      unselectMember(guild.id, userId);
    } else {
      selectMembers(guild.id, [userId]);
    }
  };

  return (
    <>
      <tr
        ref={flashRef}
        className={clsx(styles.row, isOpen && styles.open)}
        onClick={stop(() => openFullProfile(user, guild.id))}
        onContextMenu={openContextMenu}
      >
        {canSelect && (
          <td>
            <Tooltip shouldShow={!canPick} text={intl.string(t.MEMBER_SAFETY_ACTION_PERMISSIONS_MISSING)}>
              <Clickable onClick={stop(toggle)}>
                <Checkbox displayOnly usageVariant="indicator" checked={isPicked} disabled={!canPick} />
              </Clickable>
            </Tooltip>
          </td>
        )}

        <td className={cell(columns.medium)}>
          <NameCell guild={guild} user={user} member={member} />
        </td>

        <td className={cell(columns.narrow)}>
          {member.joined_at && (
            <DateCell
              time={Date.parse(member.joined_at)}
              getText={getJoinedText}
              isLong={hasLongDates}
              isSorted={sort === MemberSort.OldestInGuild}
            />
          )}
        </td>

        <td className={cell(columns.narrow)}>
          <DateCell
            time={getSnowflakeTime(userId)}
            getText={getRegisteredText}
            isLong={hasLongDates}
            isSorted={sort === MemberSort.NewestOnDiscord || sort === MemberSort.OldestOnDiscord}
          />
        </td>

        {canSeeOrigins && (
          <td className={cell(columns.narrow)}>
            <JoinMethod
              isCompact
              guild={guild}
              userId={userId}
              onSelect={({ join_source_type: source, source_invite_code: code }) => {
                void client.memberSearch.setFilters(guild.id, {
                  joinSource: source ?? null,
                  inviteCode: code ?? null,
                });
              }}
            />
          </td>
        )}

        <td className={cell(columns.medium)}>
          <RolesCell guild={guild} member={member} />
        </td>

        <td className={cell(columns.narrow)}>
          <SignalsCell member={member} />
        </td>

        <td className={cell(columns.actions)}>
          <div className={styles.actions}>
            <Tooltip asContainer text={intl.string(t.MEMBER_SAFETY_TABLE_MOD_VIEW_TOOLTIP)}>
              <Clickable
                className={styles.button}
                aria-label={intl.string(t.MEMBER_SAFETY_TABLE_MOD_VIEW_TOOLTIP)}
                onClick={stop(() => openModView(guild.id, userId))}
              >
                <ModViewIcon size={ICON_SIZE} />
              </Clickable>
            </Tooltip>

            <Tooltip asContainer text={intl.string(t.MEMBER_SAFETY_TABLE_OVERFLOW_TOOLTIP)}>
              <Clickable
                className={styles.button}
                aria-label={intl.string(t.MEMBER_SAFETY_TABLE_OVERFLOW_TOOLTIP)}
                onClick={openContextMenu}
              >
                <MoreVerticalIcon size="custom" width={ICON_SIZE} height={ICON_SIZE} color="currentColor" />
              </Clickable>
            </Tooltip>
          </div>
        </td>
      </tr>

      {contextMenu}
    </>
  );
};
