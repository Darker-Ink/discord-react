import {
  getApplicantPosition,
  getJoinRequestId,
  getSnowflakeTime,
  type Guild,
  type GuildJoinRequest,
  type User,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, MoreVerticalIcon, Text, Tooltip, type APIProfileUser } from 'discord-mana';
import { NameCell } from '@/features/members/components/table/NameCell';
import rowStyles from '@/features/members/components/table/MemberRow.module.css';
import { isAnswered, openApplication, useApplicationsView } from '@/features/members/lib/applications';
import { useModView } from '@/features/mod-view';
import { openFullProfile } from '@/features/user-profile';
import { stop } from '@/features/members/lib/stop';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { ApplicantMenu } from './ApplicantMenu';
import tableStyles from './ApplicationTable.module.css';

const ICON_SIZE = 18;

interface ApplicationRowProps {
  guild: Guild;
  request: GuildJoinRequest;
}

const formatDate = (time: number) => {
  const day = intl.data.formatDate(time, { dateStyle: 'medium' });

  return `${day} ${intl.data.formatDate(time, { timeStyle: 'short' })}`;
};

/** Someone who applied. A click opens what they wrote. */
export const ApplicationRow = ({ guild, request }: ApplicationRowProps) => {
  const isOpen = useApplicationsView(guild.id).openId === getJoinRequestId(request);
  const isInModView = useModView(guild.id)?.userId === request.user_id;
  const user = request.user as User | null | undefined;

  const { openContextMenu, contextMenu } = useContextMenu(
    ({ onClose }) => user && <ApplicantMenu guild={guild} user={user} onClose={onClose} />,
    { placement: 'bottom-end' },
  );

  if (!user) {
    return null;
  }

  const time =
    isAnswered(request.application_status) && request.actioned_at
      ? getSnowflakeTime(getApplicantPosition(request))
      : Date.parse(request.created_at ?? '');

  return (
    <tr
      className={clsx(rowStyles.row, isOpen && rowStyles.selected, isInModView && rowStyles.open)}
      onClick={() => openApplication(request)}
    >
      <td>
        <NameCell user={user} onOpen={stop(() => openFullProfile(user as APIProfileUser))} />
      </td>

      <td className={tableStyles.date}>
        <Text variant="body-sm/normal" color="text-default">
          {formatDate(time)}
        </Text>
      </td>

      <td className={tableStyles.more}>
        {request.application_status === 'SUBMITTED' && (
          <>
            <Tooltip asContainer text={intl.string(t.MEMBER_SAFETY_TABLE_OVERFLOW_TOOLTIP)}>
              <Clickable
                className={rowStyles.button}
                aria-label={intl.string(t.MEMBER_SAFETY_TABLE_OVERFLOW_TOOLTIP)}
                aria-haspopup="menu"
                onClick={openContextMenu}
              >
                <MoreVerticalIcon size="custom" width={ICON_SIZE} height={ICON_SIZE} color="currentColor" />
              </Clickable>
            </Tooltip>

            {/* Clicks in the menu would open the application too. */}
            <div onClick={(event) => event.stopPropagation()}>{contextMenu}</div>
          </>
        )}
      </td>
    </tr>
  );
};
