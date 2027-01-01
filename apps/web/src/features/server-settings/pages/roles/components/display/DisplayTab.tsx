import { intl, t } from '@discord/i18n';
import { CircleInformationIcon, Divider, Switch, Text, TextInput } from 'discord-mana';
import { canViewAsRole } from '@/features/server-settings/lib/viewAsRole';
import { PromptNotice } from '@/features/server-settings/pages/roles/components/PromptNotice';
import { RoleTabPage } from '@/features/server-settings/pages/roles/components/RoleTabPage';
import { changeRole } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import { getRoleStyle } from '@/features/server-settings/pages/roles/lib/roleStyles';
import type { RoleTabProps } from '@/features/server-settings/pages/roles/lib/tabProps';
import { RoleColorField } from './RoleColorField';
import { RoleIconField } from './RoleIconField';
import { RolePreview } from './RolePreview';
import { RoleStyleField } from './RoleStyleField';
import { ViewAsRoleField } from './ViewAsRoleField';
import styles from './DisplayTab.module.css';

const MAX_NAME_LENGTH = 100;

export const DisplayTab = ({ guild, role, isLocked, isNameFocused, header }: RoleTabProps) => (
  <RoleTabPage header={header}>
    <TextInput
      label={intl.string(t.FORM_LABEL_ROLE_NAME)}
      required
      maxLength={MAX_NAME_LENGTH}
      value={role.name}
      onChange={(name) => changeRole(role, { name })}
      disabled={isLocked}
      autoFocus={isNameFocused}
    />

    <PromptNotice role={role} className={styles.notice} />
    <Divider className={styles.divider} />
    <RoleStyleField guild={guild} role={role} disabled={isLocked} />

    {getRoleStyle(guild, role) === 'holographic' ? (
      <div className={styles.hint}>
        <CircleInformationIcon size="md" color="var(--icon-feedback-info)" />
        <Text variant="body-xs/medium">{intl.string(t.POWERUP_ENHANCED_ROLE_COLORS_HOLOGRAPHIC_DESCRIPTION)}</Text>
      </div>
    ) : (
      <div className={styles.color}>
        <RoleColorField guild={guild} role={role} disabled={isLocked} />
      </div>
    )}

    <div className={styles.icon}>
      <RoleIconField guild={guild} role={role} disabled={isLocked} />
    </div>

    <div className={styles.preview}>
      <RolePreview guild={guild} role={role} />
    </div>

    <Divider className={styles.divider} />

    <Switch
      label={intl.string(t.FORM_LABEL_HOIST_DESCRIPTION)}
      checked={role.hoist}
      onChange={(hoist) => changeRole(role, { hoist })}
      disabled={isLocked}
    />

    <Divider className={styles.divider} />

    <Switch
      label={intl.formatToPlainString(t.FORM_LABEL_MENTIONABLE, {})}
      description={intl.string(t.FORM_LABEL_MENTIONABLE_DESCRIPTION)}
      checked={role.mentionable}
      onChange={(mentionable) => changeRole(role, { mentionable })}
      disabled={isLocked}
    />

    {canViewAsRole(guild, role) && (
      <>
        <Divider className={styles.divider} />

        <div className={styles.viewAs}>
          <ViewAsRoleField guild={guild} role={role} />
        </div>
      </>
    )}
  </RoleTabPage>
);
