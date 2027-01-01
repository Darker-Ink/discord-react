import { Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './ViewedRoleNotice.module.css';

const Notice = ({ isHidden }: { isHidden: boolean }) => {
  const [isDismissed, setDismissed] = useState(false);

  return (
    !isDismissed && (
      <div className={styles.notice}>
        <Text variant="body-sm/normal">
          {intl.string(isHidden ? t.VIEW_AS_ROLES_HIDDEN_VC_WARNING : t.VIEW_AS_ROLES_VOICE_WARNING)}
        </Text>

        <Button size="sm" text={intl.string(t.DISMISS)} fullWidth onClick={() => setDismissed(true)} />
      </div>
    )
  );
};

/** What changes in voice while the user sees the server as one of its roles does. */
export const ViewedRoleNotice = ({ channel }: { channel: Channel }) => {
  const isViewingRoles = useClientStore('viewedRoles', ({ roleIds }) => (channel.guild_id ?? '') in roleIds);
  const isHidden = !usePermissions(channel.id).can(Permissions.ViewChannel);

  // The key brings a dismissed one back when it says something else.
  return isViewingRoles && <Notice key={String(isHidden)} isHidden={isHidden} />;
};
