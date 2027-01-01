import { ApplicationIntegrationType } from 'discord-api-types/v10';
import { appModals } from '@/features/apps/modals';
import { client } from '@/shared/lib/client';

/** Asks the user to add an app to their account, for its commands. Says whether they did. */
export const askToAddApp = async (applicationId: string) => {
  const known = client.stores.widgetConfigs.getState().applications[applicationId];
  const application = known ?? (await client.applications.getMany([applicationId]))[0];
  const integrationType = ApplicationIntegrationType.UserInstall;
  const scopes = application?.integration_types_config?.[integrationType]?.oauth2_install_params?.scopes;

  return new Promise<boolean>((resolve) => {
    void appModals.authorize.open(
      {
        request: { clientId: applicationId, integrationType, scopes },
        onAnswer: ({ location, isCanceled }) => resolve(Boolean(location) && !isCanceled),
      },
      { onCloseCallback: () => resolve(false) },
    );
  });
};
