import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ExpressiveModal, WarningIcon, type ModalRenderProps } from 'discord-mana';
import { UnwantedPeople } from '@/features/users/components/UnwantedPeople';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { WARNING_ARTWORK } from '@/shared/lib/artwork';

interface BlockedPeopleModalProps extends ModalRenderProps {
  channel: Channel;
  blockedIds: string[];
  ignoredIds: string[];
  onJoin: () => void;
}

const getWarning = (blockedCount: number, ignoredCount: number) => {
  if (blockedCount > 0 && ignoredCount > 0) {
    return intl.string(t.VOICE_CHANNEL_BLOCKED_AND_IGNORED_USER_JOIN_WARNING_V2);
  }

  return blockedCount > 0
    ? intl.formatToPlainString(t.VOICE_CHANNEL_BLOCKED_USER_JOIN_WARNING_V2, { n: blockedCount })
    : intl.formatToPlainString(t.VOICE_CHANNEL_IGNORED_USER_JOIN_WARNING_V2, { n: ignoredCount });
};

/** Before the user joins people they blocked or ignored. */
export const BlockedPeopleModal = ({
  channel,
  blockedIds,
  ignoredIds,
  onJoin,
  ...modalProps
}: BlockedPeopleModalProps) => {
  const allUsers = useClientStore('users', ({ users }) => users);
  const users = [...blockedIds, ...ignoredIds].map((id) => allUsers[id]).filter((user) => user !== undefined);
  const { onClose } = modalProps;

  const join = () => {
    onJoin();
    onClose();
  };

  return (
    <ExpressiveModal
      {...modalProps}
      graphic={WARNING_ARTWORK}
      title={intl.string(t.VOICE_CHANNEL_BLOCKED_USER_WARNING_JOIN_MODAL)}
      subtitle={getWarning(blockedIds.length, ignoredIds.length)}
      actions={[
        { text: intl.string(t.JOIN), variant: 'secondary', onClick: join },
        { text: intl.string(t.VOICE_CHANNEL_BLOCKED_USER_WARNING_DONT_JOIN_V2), variant: 'primary', onClick: onClose },
      ]}
    >
      <UnwantedPeople
        guildId={channel.guild_id ?? null}
        users={users}
        notes={[{ icon: <WarningIcon size="md" />, text: intl.string(t.VOICE_CHANNEL_BLOCKED_USER_WILL_BEAUDIBLE) }]}
      />
    </ExpressiveModal>
  );
};
