import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, openModal, Text } from 'discord-mana';
import { defineConfirm, errorMessage } from '@/features/modals';
import type { RoleMember } from '@/features/server-settings/pages/roles/hooks/useRoleMembers';
import { client } from '@/shared/lib/client';

const showError = (error: unknown) => {
  openModal((props) => (
    <Modal
      {...props}
      title={intl.string(t.ERROR_GENERIC_TITLE)}
      actions={[{ text: intl.string(t.OKAY), variant: 'primary', onClick: props.onClose }]}
    >
      <Text variant="body-md/normal" color="text-default">
        {errorMessage(error)}
      </Text>
    </Modal>
  ));
};

const remove = async (guildId: string, role: Role, userId: string) => {
  const roles = client.stores.members.getState().members[guildId]?.[userId]?.roles ?? [];

  try {
    await client.moderation.updateMember(guildId, userId, { roles: roles.filter((id) => id !== role.id) });
  } catch (error) {
    showError(error);
  }
};

interface RemoveProps {
  guildId: string;
  role: Role;
  member: RoleMember;
}

const confirmRemove = defineConfirm(({ guildId, role, member }: RemoveProps) => ({
  title: intl.string(t.ROLE_REMOVE_MEMBER_CONFIRM_TITLE),
  subtitle: intl.format(t.ROLE_REMOVE_MEMBER_CONFIRM_BODY, { username: member.name, roleName: role.name }),
  children: (
    <Text variant="body-md/normal" color="text-muted">
      {intl.string(t.ROLE_REMOVE_MEMBER_TIP)}
    </Text>
  ),
  variant: 'critical',
  confirmText: intl.string(t.REMOVE),
  onConfirm: () => void remove(guildId, role, member.user.id),
}));

/** Asks first, unless the user holds shift. */
export const removeFromRole = (guildId: string, role: Role, member: RoleMember, isSure: boolean) => {
  if (isSure) {
    void remove(guildId, role, member.user.id);
  } else {
    void confirmRemove.open({ guildId, role, member });
  }
};
