import { intl, t } from '@discord-react/intl';
import { useMemo, useState } from 'react';
import { StageIcon, Text, type ModalRenderProps } from 'discord-mana';
import { STAGE_MODERATOR } from '@/features/channels/lib/permissions';
import { ModalForm, useSubmit } from '@/features/modals';
import { addStageModerators } from '@/features/stages/lib/actions';
import { AudienceModal, createAudience, type MemberOrRole, type PickableRole } from '@/shared/components/AudienceModal';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/names';
import styles from './StageModeratorsModal.module.css';

interface StageModeratorsModalProps extends ModalRenderProps {
  guild: { id: string; owner_id: string };
  channel: ChannelSummary;
  roles: PickableRole[];
  members: Person[];

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;
}

/** Lets members and roles decide who speaks in a stage channel. */
export const StageModeratorsModal = ({
  guild,
  channel,
  roles,
  members,
  onSearchMembers,
  ...props
}: StageModeratorsModalProps) => {
  const [selected, setSelected] = useState<MemberOrRole[]>([]);

  const audience = useMemo(
    () => createAudience({ guild, roles, members, permissions: STAGE_MODERATOR }),
    [guild, roles, members],
  );

  const { submit, isPending, error } = useSubmit(() => addStageModerators(channel, selected), props.onClose);

  return (
    <ModalForm onSubmit={submit}>
      <AudienceModal
        {...props}
        title={intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TITLE)}
        audience={audience}
        selected={selected}
        onChange={setSelected}
        onSearchMembers={onSearchMembers}
        placeholder={intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_PLACEHOLDER)}
        description={
          <>
            <Text className={styles.channel} variant="body-lg/normal">
              <StageIcon className={styles.icon} size="sm" color="currentColor" />
              {channel.name}
            </Text>

            <Text className={styles.description} variant="body-sm/normal">
              {intl.string(t.CHANNEL_PERMISSIONS_MODERATOR_DESCRIPTION)}
            </Text>
          </>
        }
        hint={
          <>
            <Text className={styles.hint} variant="body-xs/normal">
              {intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_SUBTITLE)}
            </Text>

            {error && (
              <Text className={styles.hint} variant="body-xs/normal" color="text-feedback-critical" role="alert">
                {error}
              </Text>
            )}
          </>
        }
        actions={[
          { text: intl.string(t.CANCEL), variant: 'secondary', type: 'button', onClick: props.onClose },
          { text: intl.string(t.ADD), variant: 'primary', type: 'submit', autoFocus: false, loading: isPending },
        ]}
      />
    </ModalForm>
  );
};
