import { intl, t } from '@discord/i18n';
import { LaptopPhoneIcon, MobilePhoneIcon, ScreenIcon, Stack, Text, tokens, VrHeadsetIcon } from 'discord-mana';
import type { ReactNode } from 'react';
import { IconSquare } from '@/features/settings/components/common/IconSquare';
import type { SettingIcon } from '@/features/settings/lib/nodes/types';
import { navigate } from '@/features/settings/lib/navigation/navigate';

const ICONS: Record<string, SettingIcon> = {
  ios: MobilePhoneIcon,
  android: MobilePhoneIcon,
  'horizon os': VrHeadsetIcon,
};

/** Discord sends names like "Windows" or "iOS". */
export const getDeviceIcon = (os = ''): SettingIcon => ICONS[os.toLowerCase().trim()] ?? ScreenIcon;

interface DeviceRowProps {
  icon: SettingIcon;
  isMuted?: boolean;
  os: string;
  app?: string | null;
  description: ReactNode;

  /** At the end. */
  children?: ReactNode;
}

export const DeviceRow = ({ icon, isMuted = false, os, app, description, children }: DeviceRowProps) => (
  <Stack direction="horizontal" align="center" gap="sm" role="listitem">
    <IconSquare icon={icon} color={isMuted ? tokens.colors.ICON_MUTED : undefined} />

    <Stack direction="vertical" gap="xxs">
      <Stack direction="horizontal" gap="xs">
        <Text variant="body-md/semibold" color="text-strong">
          {os}
        </Text>

        {app && (
          <>
            <Text variant="body-md/medium" color="text-subtle" aria-hidden>
              •
            </Text>

            <Text variant="body-md/medium" color="text-subtle">
              {app}
            </Text>
          </>
        )}
      </Stack>

      <Text variant="body-sm/normal" color="text-muted">
        {description}
      </Text>
    </Stack>

    {children}
  </Stack>
);

/** Devices from before Discord kept a list. */
export const OldDevicesRow = () => (
  <DeviceRow
    icon={LaptopPhoneIcon}
    isMuted
    os={intl.string(t.AUTH_SESSIONS_UNKNOWN_LEGACY)}
    description={intl.format(t.AUTH_SESSIONS_UNKNOWN_LEGACY_LOG_OUT, { onClick: () => navigate('account_panel') })}
  />
);
