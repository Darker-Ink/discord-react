import { intl, t } from '@discord/i18n';
import { useMemo, useState } from 'react';
import {
  DEFAULT_ROLE_COLOR_STRING,
  SearchableSelect,
  Switch,
  getRoleColorString,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  canEveryonePost,
  getPostingRoleIds,
  savePostPermissions,
  type PostingRole,
} from '@/features/channels/lib/postPermissions';
import styles from './PostPermissionsModal.module.css';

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

  const save = () => savePostPermissions({ guildId, channel, roles: otherRoles, roleIds, isEveryoneAllowed });

  return (
    <FormModal
      {...props}
      title={intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_TITLE)}
      submitText={intl.string(t.SAVE)}
      focusesSubmit
      onSubmit={save}
      canSubmit={roleIds.length > 0 || isEveryoneAllowed}
    >
      <div className={styles.roles}>
        <SearchableSelect
          selectionMode="multiple"
          maxOptionsVisible={5}
          placeholder={intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_ROLE_INPUT_PLACEHOLDER)}
          value={roleIds}
          onSelectionChange={(ids: unknown[]) => setRoleIds(ids as string[])}
          options={otherRoles.map((role) => ({
            id: role.id,
            value: role.id,
            label: role.name,
            leading: (
              <div
                className={styles.dot}
                style={{ background: getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING }}
              />
            ),
          }))}
        />
      </div>

      <div className={styles.row}>
        <Switch
          label={intl.string(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_LET_EVERYONE_POST)}
          description={intl.format(t.FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_DESCRIPTION_2, {})}
          checked={isEveryoneAllowed}
          onChange={setEveryoneAllowed}
        />
      </div>
    </FormModal>
  );
};
