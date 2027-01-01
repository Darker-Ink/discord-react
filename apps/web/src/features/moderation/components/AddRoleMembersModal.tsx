import { intl, t } from '@discord/i18n';
import { useMemo, useState } from 'react';
import { OverwriteType, type APIRole } from 'discord-api-types/v10';
import { Text, type ModalRenderProps } from 'discord-mana';
import { ModalForm, useSubmit } from '@/features/modals';
import { MAX_NEW_MEMBERS } from '@/features/moderation/lib/roles';
import { AudienceModal, type MemberOrRole } from '@/shared/components/AudienceModal';
import type { Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import styles from './AddRoleMembersModal.module.css';

interface AddRoleMembersModalProps extends ModalRenderProps {
  guildId: string;
  role: Pick<APIRole, 'id' | 'name'>;

  /** Members who don't have the role yet. */
  members: Person[];

  /** For loading more members that match. */
  onSearch?: (query: string) => void;
}

export const AddRoleMembersModal = ({ guildId, role, members, onSearch, ...props }: AddRoleMembersModalProps) => {
  const [selected, setSelected] = useState<MemberOrRole[]>([]);

  const audience = useMemo(
    () => ({ roles: [], members: members.map((user) => ({ id: user.id, type: OverwriteType.Member as const, user })) }),
    [members],
  );

  const add = () => {
    const userIds = selected.map(({ id }) => id);

    return client.moderation.addToRole(guildId, role.id, userIds);
  };

  const { submit, isPending, error } = useSubmit(add, props.onClose);

  return (
    <ModalForm onSubmit={submit}>
      <AudienceModal
        {...props}
        title={intl.string(t.ROLE_ADD_MEMBERS_TITLE)}
        subtitle={intl.format(t.ROLE_ADD_MEMBERS_ROLE_DESCRIPTION, {
          numMembers: MAX_NEW_MEMBERS,
          roleName: role.name,
        })}
        audience={audience}
        selected={selected}
        onChange={setSelected}
        limit={MAX_NEW_MEMBERS}
        onSearchMembers={onSearch}
        placeholder={intl.string(t.ROLE_ADD_MEMBERS_SEARCH)}
        hint={
          error && (
            <Text className={styles.error} variant="body-xs/normal" color="text-feedback-critical" role="alert">
              {error}
            </Text>
          )
        }
        actions={[
          { text: intl.string(t.CANCEL), variant: 'secondary', type: 'button', onClick: props.onClose },
          {
            text: intl.string(t.ADD),
            variant: 'primary',
            type: 'submit',
            autoFocus: false,
            loading: isPending,
            disabled: selected.length === 0,
          },
        ]}
      />
    </ModalForm>
  );
};
