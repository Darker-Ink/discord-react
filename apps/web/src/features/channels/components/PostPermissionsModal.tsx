import { useMemo, useState } from 'react';
import {
  DEFAULT_ROLE_COLOR_STRING,
  RoleCircle,
  SearchableSelect,
  Stack,
  Switch,
  getRoleColorString,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal, UserError } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  canEveryonePost,
  getPostingRoleIds,
  savePostPermissions,
  type PostingRole,
} from '@/features/channels/lib/postPermissions';

interface PostPermissionsModalProps extends ModalRenderProps {
  guildId: string;
  channel: ChannelSummary;

  /** All roles of the server, with @everyone. */
  roles: PostingRole[];
}

/** Which roles can create posts in a forum. */
export const PostPermissionsModal = ({ guildId, channel, roles, ...props }: PostPermissionsModalProps) => {
  const everyone = roles.find(({ id }) => id === guildId);
  const otherRoles = useMemo(() => roles.filter(({ id }) => id !== guildId), [roles, guildId]);

  const [roleIds, setRoleIds] = useState(() => getPostingRoleIds(channel, otherRoles, everyone));
  const [isEveryoneAllowed, setEveryoneAllowed] = useState(() => canEveryonePost(channel, everyone));

  const save = async () => {
    try {
      await savePostPermissions({ guildId, channel, roles: otherRoles, roleIds, isEveryoneAllowed });
    } catch {
      throw new UserError('Failed to save permission change.');
    }
  };

  return (
    <FormModal
      {...props}
      title="Who can create a post?"
      submitText="Save"
      canSubmit={roleIds.length > 0 || isEveryoneAllowed}
      onSubmit={save}
    >
      <Stack gap={16}>
        <SearchableSelect
          selectionMode="multiple"
          placeholder="Enter @role..."
          value={roleIds}
          onSelectionChange={(ids: unknown[]) => setRoleIds(ids as string[])}
          options={otherRoles.map((role) => ({
            id: role.id,
            value: role.id,
            label: role.name,
            leading: <RoleCircle color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} />,
          }))}
        />

        <Switch
          label="Let @everyone post"
          description={
            <>
              Forums that <strong>let all members post</strong> have more success keeping their servers active and
              engaging members.
            </>
          }
          checked={isEveryoneAllowed}
          onChange={setEveryoneAllowed}
        />
      </Stack>
    </FormModal>
  );
};
