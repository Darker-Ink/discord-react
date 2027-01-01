import type { Channel, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, ExpressiveModal, Text, WarningIcon, type ModalRenderProps } from 'discord-mana';
import type { ReactNode } from 'react';
import { GroupFaces } from '@/shared/components/GroupFaces';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useMember } from '@/shared/hooks/useEntities';
import { WARNING_ARTWORK } from '@/shared/lib/artwork';
import { getDisplayName } from '@/shared/lib/names';
import styles from './BlockedPeopleModal.module.css';

interface BlockedPeopleModalProps extends ModalRenderProps {
  channel: Channel;
  blockedIds: string[];
  ignoredIds: string[];
  onJoin: () => void;
}

interface RowProps {
  icon: ReactNode;
  children: ReactNode;
}

const Row = ({ icon, children }: RowProps) => (
  <div className={styles.row}>
    <div className={styles.icon}>{icon}</div>
    <Text variant="body-md/medium">{children}</Text>
  </div>
);

const getWarning = (blockedCount: number, ignoredCount: number) => {
  if (blockedCount > 0 && ignoredCount > 0) {
    return intl.string(t.VOICE_CHANNEL_BLOCKED_AND_IGNORED_USER_JOIN_WARNING_V2);
  }

  return blockedCount > 0
    ? intl.formatToPlainString(t.VOICE_CHANNEL_BLOCKED_USER_JOIN_WARNING_V2, { n: blockedCount })
    : intl.formatToPlainString(t.VOICE_CHANNEL_IGNORED_USER_JOIN_WARNING_V2, { n: ignoredCount });
};

const PersonName = ({ user, guildId }: { user: User; guildId: string }) => (
  <Text tag="span" variant="body-md/semibold">
    {getDisplayName(user, useMember(guildId, user.id))}
  </Text>
);

const PeopleRow = ({ guildId, users }: { guildId: string; users: User[] }) => {
  const [first, second] = users;

  const getText = () => {
    if (!second) {
      return intl.format(t.RESTRICTED_USER_JOIN_WARNING, {
        usernameHook: (_, key) => <PersonName key={key} user={first} guildId={guildId} />,
      });
    }

    const names = {
      usernameHook1: (_: ReactNode, key: string) => <PersonName key={key} user={first} guildId={guildId} />,
      usernameHook2: (_: ReactNode, key: string) => <PersonName key={key} user={second} guildId={guildId} />,
    };

    if (users.length === 2) {
      return intl.format(t.RESTRICTED_TWO_USERS_JOIN_WARNING, names);
    }

    return users.length === 3
      ? intl.format(t.RESTRICTED_THREE_USERS_JOIN_WARNING, names)
      : intl.format(t.RESTRICTED_MANY_USERS_JOIN_WARNING, { ...names, numberOfOtherUsers: users.length - 2 });
  };

  return (
    <Row
      icon={
        second ? (
          <GroupFaces back={first} front={second} size={32} isOnline={false} isTyping={false} />
        ) : (
          <UserAvatar user={first} />
        )
      }
    >
      {getText()}
    </Row>
  );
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
      <div className={styles.rows}>
        {users.length > 0 && <PeopleRow guildId={channel.guild_id ?? ''} users={users} />}
        <Divider />
        <Row icon={<WarningIcon size="md" />}>{intl.string(t.VOICE_CHANNEL_BLOCKED_USER_WILL_BEAUDIBLE)}</Row>
      </div>
    </ExpressiveModal>
  );
};
