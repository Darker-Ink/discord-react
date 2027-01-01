import { intl, t } from '@discord/i18n';
import { Clickable, formatDate, Text, UserIcon } from 'discord-mana';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { useTableRights } from '@/features/members/hooks/useTableRights';
import { showNewMembers } from '@/features/members/lib/showNewMembers';
import styles from './NewMembersNotice.module.css';

/** People who joined while the table was open. A click puts them in it. */
export const NewMembersNotice = ({ guildId, onShow }: { guildId: string; onShow: () => void }) => {
  const { newUserIds, newSince } = useMemberSearch(guildId);
  const { canSeeOrigins, canSelect } = useTableRights(guildId);

  if (newUserIds.length === 0) {
    return null;
  }

  const show = () => showNewMembers(guildId, onShow);

  return (
    <tr className={styles.notice} onClick={show}>
      <td colSpan={3}>
        <Text variant="body-sm/normal" color="text-overlay-light">
          {intl.format(t.MEMBER_SAFETY_TABLE_NEW_MEMBER_NOTICE_LABEL, {
            count: newUserIds.length.toLocaleString(intl.currentLocale),
            date: formatDate(new Date(newSince), 'h:mm A'),
          })}
        </Text>
      </td>

      <td colSpan={1 + Number(canSeeOrigins) + Number(canSelect)} />

      <td colSpan={2}>
        <Clickable
          className={styles.action}
          onClick={(event) => {
            event.stopPropagation();
            show();
          }}
        >
          <Text variant="body-sm/normal" color="text-overlay-light">
            {intl.string(t.MEMBER_SAFETY_TABLE_NEW_MEMBER_NOTICE_ACTION)}
          </Text>

          <UserIcon size="custom" width={16} height={16} color="var(--white)" />
        </Clickable>
      </td>
    </tr>
  );
};
