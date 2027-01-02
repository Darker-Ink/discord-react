import { intl, t } from '@discord/i18n';
import { CircleCheckIcon, CircleInformationIcon, ExpressiveModal, type ModalRenderProps } from 'discord-mana';
import { UnwantedPeople } from '@/features/users/components/UnwantedPeople';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { WARNING_ARTWORK } from '@/shared/lib/artwork';

interface BlockedInGroupModalProps extends ModalRenderProps {
  blockedIds: string[];
  ignoredIds: string[];
  onLeave: () => void;
}

const getWarning = (blockedCount: number, ignoredCount: number) => {
  if (blockedCount > 0 && ignoredCount > 0) {
    return intl.string(t.GDM_BLOCKED_AND_IGNORED_USER_WARNING_V2);
  }

  return blockedCount > 0
    ? intl.formatToPlainString(t.GDM_BLOCKED_USER_WARNING_V2, { n: blockedCount })
    : intl.formatToPlainString(t.GDM_IGNORED_USER_WARNING_V2, { n: ignoredCount });
};

/** Asks whether the user wants to stay in a group with people they blocked or ignored. */
export const BlockedInGroupModal = ({ blockedIds, ignoredIds, onLeave, ...props }: BlockedInGroupModalProps) => {
  const { onClose } = props;
  const allUsers = useClientStore('users', ({ users }) => users);
  const users = [...blockedIds, ...ignoredIds].map((id) => allUsers[id]).filter((user) => user !== undefined);

  const leave = () => {
    onLeave();
    onClose();
  };

  return (
    <ExpressiveModal
      {...props}
      graphic={WARNING_ARTWORK}
      title={intl.string(t.GDM_BLOCKED_USER_WARNING_LEAVE_GROUP_MODAL)}
      subtitle={getWarning(blockedIds.length, ignoredIds.length)}
      actions={[
        { text: intl.string(t.GDM_BLOCKED_USER_WARNING_STAY_V2), variant: 'secondary', onClick: onClose },
        { text: intl.string(t.LEAVE), variant: 'primary', onClick: leave },
      ]}
    >
      <UnwantedPeople
        guildId={null}
        users={users}
        notes={[
          { icon: <CircleCheckIcon size="md" />, text: intl.string(t.GDM_BLOCKED_USER_WARNING_NO_NOTIFY) },
          { icon: <CircleInformationIcon size="md" />, text: intl.string(t.GDM_BLOCKED_USER_WARNING_INVITE_NEEDED) },
        ]}
      />
    </ExpressiveModal>
  );
};
