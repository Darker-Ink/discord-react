import { ApplicationWidgetLayout, type ApplicationWidgetLayoutProps } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';

interface ApplicationWidgetPreviewProps {
  applicationId: string;
  isSmall: boolean;
}

/** What an app wants its widget to look like in lists. */
export const ApplicationWidgetPreview = ({ applicationId, isSmall }: ApplicationWidgetPreviewProps) => {
  const config = useClientStore('widgetConfigs', ({ configs }) => configs[applicationId]?.value?.[0]);

  return (
    <ApplicationWidgetLayout
      surface="add_widget_preview"
      surfaceConfig={config?.surfaces?.add_widget_preview as ApplicationWidgetLayoutProps['surfaceConfig']}
      applicationId={applicationId}
      identity={null}
      assets={config?.resolved_assets as ApplicationWidgetLayoutProps['assets']}
      isSmall={isSmall}
    />
  );
};
