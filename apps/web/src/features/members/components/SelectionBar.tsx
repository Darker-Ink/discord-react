import { intl, t } from '@discord/i18n';
import { ButtonColors, HammerIcon, Text, TextButton, UserIcon } from 'discord-mana';
import { canPickMember } from '@/features/members/hooks/useSelectPage';
import { useTableRights } from '@/features/members/hooks/useTableRights';
import { clearSelection, useSelection } from '@/features/members/lib/selection';
import { moderationModals } from '@/features/moderation';
import { SlideIn, UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { client } from '@/shared/lib/client';
import styles from './SelectionBar.module.css';

/** What can be done with everyone who's picked in the table. */
export const SelectionBar = ({ guildId }: { guildId: string }) => {
  const { canSelect } = useTableRights(guildId);
  const selection = useSelection(guildId);
  const userIds = [...selection].filter((id) => canPickMember(guildId, id));

  if (!canSelect) {
    return null;
  }

  const ban = () => {
    const { users } = client.stores.users.getState();

    void moderationModals.ban.open({ guildId, users: userIds.flatMap((id) => users[id] ?? []) });
  };

  return (
    <div className={styles.area}>
      <SlideIn isShown={selection.size > 0}>
        <UnsavedChangesBar
          isSaveDisabled={userIds.length === 0}
          saveColor={ButtonColors.RED}
          onSave={ban}
          saveLabel={
            <span className={styles.ban}>
              <HammerIcon size="custom" width={20} height={20} color="currentColor" />

              <Text variant="body-sm/semibold" color="none">
                {intl.string(t.MEMBER_SAFETY_ACTION_NOTICE_BAN_ACTION)}
              </Text>
            </span>
          }
          message={
            <span className={styles.message}>
              <UserIcon size="custom" width={24} height={24} color="var(--primary-500)" />

              <Text variant="heading-sm/semibold" color="text-default">
                {intl.format(t.MEMBER_SAFETY_ACTION_NOTICE_SELECTED_MEMBERS_MESSAGE, { count: selection.size })}
              </Text>

              <TextButton
                text={intl.string(t.MEMBER_SAFETY_ACTION_NOTICE_CLEAR_SELECTION)}
                onClick={() => clearSelection(guildId)}
              />
            </span>
          }
        />
      </SlideIn>
    </div>
  );
};
