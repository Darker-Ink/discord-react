import { Stack } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import type { MissingSettings } from '@/features/server-settings/lib/communitySetup';
import { splitRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import { ChangeList } from './ChangeList';
import { PermissionBox } from './PermissionBox';

interface CommunityDefaultsStepProps {
  missing: MissingSettings;
  everyonePermissions: string;
}

export const CommunityDefaultsStep = ({ missing, everyonePermissions }: CommunityDefaultsStepProps) => {
  const { enabled, disabled } = splitRiskyPermissions(everyonePermissions, true);

  return (
    <Stack gap={24}>
      <ChangeList
        changes={[
          {
            isNeeded: missing.notifications,
            title: intl.string(t.ENABLE_COMMUNITY_MODAL_DEFAULT_NOTIFICATION_SETTINGS_LABEL),
            description: intl.string(t.ENABLE_COMMUNITY_MODAL_DEFAULT_NOTIFICATION_SETTINGS_DESCRIPTION),
          },
          {
            isNeeded: missing.permissions,
            title: intl.format(t.ENABLE_COMMUNITY_MODAL_EVERYONE_ROLE_PERMISSION_LABEL_MANA, {}),
            description: intl.string(t.ENABLE_COMMUNITY_MODAL_EVERYONE_ROLE_PERMISSION_TOOLTIP),
          },
        ]}
      />

      {missing.permissions && (
        <Stack gap={8}>
          <PermissionBox
            title={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_DISABLING_PERMISSIONS)}
            permissions={enabled}
            isWarning
          />

          {disabled.length > 0 && (
            <PermissionBox
              title={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_DISABLED_PERMISSIONS)}
              permissions={disabled}
            />
          )}
        </Stack>
      )}
    </Stack>
  );
};
