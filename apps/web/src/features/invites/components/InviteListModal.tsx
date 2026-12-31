import type { APIExtendedInvite } from 'discord-api-types/v10';
import { IconButton, Modal, Spinner, Text, TrashIcon, type ModalRenderProps } from 'discord-mana';
import { UserRow } from '@/shared/components/UserRow';
import { useChannelInvites } from '@/features/invites/hooks/useChannelInvites';
import { useNow } from '@/features/invites/hooks/useNow';
import { formatTimeLeft } from '@/features/invites/lib/formatTimeLeft';
import styles from './InviteListModal.module.css';

interface InviteTableProps {
  invites: APIExtendedInvite[];
  onRevoke: (code: string) => void;
}

const COLUMNS = ['Inviter', 'Invite Code', 'Expires'];

const InviteTable = ({ invites, onRevoke }: InviteTableProps) => {
  const now = useNow();

  const sorted = invites.toSorted((a, b) => (a.inviter?.username ?? '').localeCompare(b.inviter?.username ?? ''));

  return (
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
            <td className={styles.inviter}>{invite.inviter && <UserRow user={invite.inviter} />}</td>

            <td>
              <Text className={styles.code} variant="body-sm/normal" selectable>
                {invite.code}
              </Text>
            </td>

            <td>
              <Text className={styles.expiry} tag="div" variant="body-sm/normal">
                {invite.expires_at ? (
                  formatTimeLeft(new Date(invite.expires_at), now)
                ) : (
                  <span aria-label="Never">∞</span>
                )}

                <IconButton
                  size="sm"
                  variant="critical-secondary"
                  aria-label="Remove"
                  icon={TrashIcon}
                  onClick={() => onRevoke(invite.code)}
                />
              </Text>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

interface InviteListModalProps extends ModalRenderProps {
  /** The group. */
  channelId: string;

  /** Skips loading them. */
  invites?: APIExtendedInvite[];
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
        <div className={styles.message}>
          <Spinner />
        </div>
      )}

      {invites?.length === 0 && (
        <div className={styles.message}>
          <Text variant="body-md/normal" color="text-muted">
            No invites yet!
          </Text>
        </div>
      )}

      {invites && invites.length > 0 && <InviteTable invites={invites} onRevoke={(code) => void revoke(code)} />}
    </Modal>
  );
};
