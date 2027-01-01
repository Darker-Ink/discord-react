import { intl, t } from '@discord/i18n';
import { AdvancedScrollerAuto, showToast } from 'discord-mana';
import { useState } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { serverSettingsStore } from '@/features/server-settings/lib/serverSettingsStore';
import { NoRoles } from './components/NoRoles';
import { RoleEditor } from './components/RoleEditor';
import { RoleList } from './components/RoleList';
import { useEditedRoles } from './hooks/useEditedRoles';
import { createRole } from './lib/createRole';
import { LIST, type RoleView } from './lib/roleView';
import styles from './RolesPage.module.css';

export const RolesPage = () => {
  const guild = useOpenGuild();
  const roles = useEditedRoles(guild);
  const ownRoles = roles.filter(({ id }) => id !== guild.id);

  const [view, setView] = useState<RoleView>(() => {
    return { ...LIST, roleId: serverSettingsStore.getState().roleId ?? null };
  });

  const [isCreating, setIsCreating] = useState(false);

  // The list stays when its last role is deleted.
  const [hadRoles, setHadRoles] = useState(ownRoles.length > 0);

  if (!hadRoles && ownRoles.length > 0) {
    setHadRoles(true);
  }

  const create = async () => {
    setIsCreating(true);

    try {
      setView({ roleId: (await createRole(guild.id)).id, tab: 'display' });
    } catch {
      showToast({ text: intl.string(t.SOMETHING_WENT_WRONG), variant: 'critical' });
    }

    setIsCreating(false);
  };

  // A role that was just made can come a moment later than the answer. One that's deleted leads back to the list.
  const role = roles.find(({ id }) => id === view.roleId);

  if (role) {
    return (
      <RoleEditor
        key={guild.id}
        guild={guild}
        roles={roles}
        role={role}
        view={view}
        onChangeView={setView}
        onCreate={() => void create()}
      />
    );
  }

  return (
    <AdvancedScrollerAuto className={styles.scroller}>
      <div className={styles.page}>
        {hadRoles ? (
          <RoleList
            guild={guild}
            roles={ownRoles}
            onOpen={setView}
            isCreating={isCreating}
            onCreate={() => void create()}
          />
        ) : (
          <NoRoles
            guild={guild}
            onOpenEveryone={() => setView({ roleId: guild.id, tab: 'permissions' })}
            isCreating={isCreating}
            onCreate={() => void create()}
          />
        )}
      </div>
    </AdvancedScrollerAuto>
  );
};
