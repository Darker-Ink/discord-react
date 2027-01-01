import type { Application } from '@discord/core';
import { messageModals } from '@/features/message-modals';
import { useAuthorizations } from '@/features/settings/pages/connected-apps/lib/authorizations';
import { getConnectPage } from '@/features/settings/pages/connected-apps/lib/connectableApps';
import { getApplicationIconURL } from '@/shared/lib/applications';
import { ConnectButton } from './ConnectButton';

interface AppButtonProps {
  app: Application;
}

/** For a service that's connected on a page of its own. */
export const AppButton = ({ app }: AppButtonProps) => {
  const { isLoaded } = useAuthorizations();
  const url = getConnectPage(app);

  return (
    <ConnectButton
      name={app.name}
      icon={getApplicationIconURL(app)}
      isRound
      isDisabled={!isLoaded || !url}
      onClick={() => url && void messageModals.leaveDiscord.open({ url })}
    />
  );
};
