import { intl, t } from '@discord/i18n';
import { Heading, Stack } from 'discord-mana';
import { closeIconPanel, resetIconPreview } from '@/features/app-icons/lib/appIcon';
import { CustomizePanel } from '@/shared/components/CustomizePanel';
import { NitroMark } from '@/shared/components/NitroMark';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { AppIconSwatches } from './AppIconSwatches';

export const AppIconPanel = () => (
  <CustomizePanel
    title={intl.string(t.APP_ICON_PREVIEW_TITLE)}
    titleMark={<NitroMark size="sm" color="var(--icon-strong)" />}
    isPreview={!useNitroFeature('appIcons')}
    settingsKey="appearance_in_app_icon_category"
    onClose={closeIconPanel}
    onClickOutside={resetIconPreview}
  >
    <Stack gap={32}>
      <Heading variant="body-sm/normal" color="text-subtle">
        {intl.string(t.APP_ICON_SETTINGS_DESCRIPTION)}
      </Heading>

      <AppIconSwatches size={60} />
    </Stack>
  </CustomizePanel>
);
