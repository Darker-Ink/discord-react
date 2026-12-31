import { Stack } from 'discord-mana';
import type { MissingSettings } from '@/features/server-settings/lib/communitySetup';
import { splitRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import { ChangeList } from './ChangeList';
import { PermissionBox } from './PermissionBox';

interface CommunityDefaultsStepProps {
  missing: MissingSettings;
  everyonePermissions: string;
}

export const CommunityDefaultsStep = ({ missing, everyonePermissions }: CommunityDefaultsStepProps) => {
  const { enabled, disabled } = splitRiskyPermissions(everyonePermissions);

  return (
    <Stack gap={24}>
      <ChangeList
        changes={[
          {
            isNeeded: missing.notifications,
            title: 'Set default settings to Mentions Only',
            description:
              'Because Community Servers tend to have a lot of people talking at once, defaulting Server Notifications for members to Mentions Only can help reduce members leaving. Members can always override this option.',
          },
          {
            isNeeded: missing.permissions,
            title: (
              <>
                Disable risky permissions for <strong>@everyone</strong>
              </>
            ),
            description: `This will remove the following permissions from the @everyone role: ${enabled.join(', ')}.`,
          },
        ]}
      />

      {missing.permissions && (
        <Stack gap={8}>
          <PermissionBox title="Disabling risky permissions..." permissions={enabled} isWarning />
          {disabled.length > 0 && <PermissionBox title="Currently Disabled" permissions={disabled} />}
        </Stack>
      )}
    </Stack>
  );
};
