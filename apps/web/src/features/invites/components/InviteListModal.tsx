import { intl, t } from '@discord-react/intl';
import type { ManagedInvite } from '@discord-react/core';
import {
  Avatar,
  Heading,
  IconButton,
  Modal,
  Spinner,
  Stack,
  Text,
  TrashIcon,
  getDefaultAvatarURL,
  type ModalRenderProps,
} from 'discord-mana';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { useChannelInvites } from '@/features/invites/hooks/useChannelInvites';
import { useNow } from '@/shared/hooks/useNow';
import { formatTimeLeft } from '@/features/invites/lib/formatTimeLeft';
import styles from './InviteListModal.module.css';

interface InviteTableProps {
  invites: ManagedInvite[];
  onRevoke: (code: string) => void;
}

const COLUMNS = ['Inviter', 'Invite Code', 'Expires'];

const Inviter = ({ user }: { user: Person }) => (
  <div className={styles.inviter}>
    <Avatar src={getDefaultAvatarURL(user, 24)} size="SIZE_24" aria-hidden />

    <Text variant="body-md/medium" lineClamp={1}>
      {getDisplayName(user)}
    </Text>
  </div>
);

const InviteTable = ({ invites, onRevoke }: InviteTableProps) => {
  const now = useNow();

  const sorted = invites.toSorted((a, b) => (a.inviter?.username ?? '').localeCompare(b.inviter?.username ?? ''));

  return (
    <div className={styles.container}>
      <table className={styles.table} aria-label="Invites">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col">
                <Text variant="body-sm/medium">{column}</Text>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {sorted.map((invite) => (
            <tr key={invite.code}>
              <td>{invite.inviter && <Inviter user={invite.inviter} />}</td>

              <td>
                <Text className={styles.code} variant="body-sm/normal" selectable>
                  {invite.code}
                </Text>
              </td>

              <td>
                <Stack direction="horizontal" align="center" gap={8}>
                  <Text className={styles.countdown} variant="body-sm/normal">
                    {invite.expires_at ? (
                      formatTimeLeft(new Date(invite.expires_at), now)
                    ) : (
                      <span aria-label="Never">∞</span>
                    )}
                  </Text>

                  <IconButton
                    size="sm"
                    variant="critical-secondary"
                    aria-label="Remove"
                    icon={TrashIcon}
                    onClick={() => onRevoke(invite.code)}
                  />
                </Stack>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface InviteListModalProps extends ModalRenderProps {
  /** The group. */
  channelId: string;

  /** Skips loading them. */
  invites?: ManagedInvite[];
}

/** The links people can join a group with. */
export const InviteListModal = ({ channelId, invites: knownInvites, onClose, ...props }: InviteListModalProps) => {
  const { invites, error, revoke } = useChannelInvites(channelId, knownInvites);

  return (
    <Modal
      {...props}
      onClose={onClose}
      title="Invites"
      subtitle="Here's a list of all active invite links. You can revoke any one."
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={[{ text: 'Done', onClick: onClose }]}
    >
      {!invites && !error && (
        <div className={styles.spinner}>
          <Spinner type="spinningCircle" />
        </div>
      )}

      {invites?.length === 0 && (
        <div className={styles.empty}>
          <div className={styles.artwork} />

          <Heading className={styles.emptyTitle} variant="heading-lg/semibold" color="text-muted">
            {intl.string(t.NO_INVITES_CAPTION)}
          </Heading>
        </div>
      )}

      {invites && invites.length > 0 && <InviteTable invites={invites} onRevoke={(code) => void revoke(code)} />}
    </Modal>
  );
};
