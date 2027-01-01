import type { Application } from '@discord/core';
import { messageModals } from '@/features/message-modals';
import { useAuthorizations } from '@/features/settings/lib/authorizations';
import { getConnectPage } from '@/features/settings/pages/connected-apps/lib/connectableApps';
import { getAppIconURL } from '@/shared/lib/cdn';
import { ConnectButton } from './ConnectButton';

interface AppButtonProps {
  app: Application;
  isPlain?: boolean;
}

/** For a service that's connected on a page of its own. */
export const AppButton = ({ app, isPlain }: AppButtonProps) => {
  const { isLoaded } = useAuthorizations();
  const url = getConnectPage(app);

  return (
    <ConnectButton
      name={app.name}
      icon={getAppIconURL(app, 128)}
      isRound
      isPlain={isPlain}
      isDisabled={!isLoaded || !url}
      onClick={() => url && void messageModals.leaveDiscord.open({ url })}
    />
  );
};
