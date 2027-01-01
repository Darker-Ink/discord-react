import { intl, t } from '@discord/i18n';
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
import { FormModalFrame, useSubmit } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  canEveryonePost,
  getPostingRoleIds,
  savePostPermissions,
  type PostingRole,
} from '@/features/channels/lib/postPermissions';
import { SaveErrorText } from './SaveErrorText';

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

  const { submit, isPending, error } = useSubmit(
    () => savePostPermissions({ guildId, channel, roles: otherRoles, roleIds, isEveryoneAllowed }),
    props.onClose,
  );

  return (
    <FormModalFrame
      {...props}
      form={{ submit, isPending, error: undefined }}
      title={intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_TITLE)}
      submitText={intl.string(t.SAVE)}
      canSubmit={roleIds.length > 0 || isEveryoneAllowed}
    >
      <Stack gap={16}>
        <SearchableSelect
          selectionMode="multiple"
          placeholder={intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_ROLE_INPUT_PLACEHOLDER)}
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
          label={intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_LET_EVERYONE_POST)}
          description={intl.format(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_DESCRIPTION_2, {})}
          checked={isEveryoneAllowed}
          onChange={setEveryoneAllowed}
        />

        {error && <SaveErrorText>{intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_ERROR)}</SaveErrorText>}
      </Stack>
    </FormModalFrame>
  );
};
