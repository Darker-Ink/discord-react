import { useRef } from 'react';
import { Button, Menu, MenuGroup, MenuItem, Popout } from '@discord-mana/components';
import { LinkExternalSmallIcon, PlusSmallIcon } from '@discord-mana/icons';
import type { APIProfileApplication, APIProfileUser } from './types';
import { useUserProfileActions } from './UserProfileActions';
import type { UserProfileData } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';

const CAN_COPY = typeof window !== 'undefined' && typeof window.navigator?.clipboard?.writeText === 'function';

/** The link that installs an app: its custom install URL, else Discord's authorize page with its install params. */
export const getApplicationInstallURL = (application: APIProfileApplication) => {
  if (application.custom_install_url != null) return application.custom_install_url;
  const params = new URLSearchParams();
  params.set('client_id', application.id);
  const hasIntegrationTypes = Object.values(application.integration_types_config ?? {}).some(
    (config) => config?.oauth2_install_params != null,
  );
  if (application.install_params != null && !hasIntegrationTypes) {
    params.set('permissions', application.install_params.permissions);
    params.set('scope', application.install_params.scopes.join(' '));
  }
  return `https://discord.com/oauth2/authorize?${params.toString()}`;
};

/** Apps can be added only with an install link or install params. */
export const isInstallable = (application: APIProfileApplication) =>
  application.custom_install_url != null ||
  application.install_params != null ||
  Object.values(application.integration_types_config ?? {}).some((config) => config?.oauth2_install_params != null);

interface UserProfileAddAppButtonProps {
  user: APIProfileUser;
  data: UserProfileData;
  /** As the main button of the full profile. */
  isMain?: boolean;
  onClose?: () => void;
}

/** An app's Add App button, which links out for custom install links. */
export const UserProfileAddAppButton = ({ user, data, isMain = false, onClose }: UserProfileAddAppButtonProps) => {
  const i18n = useUserProfileI18n();
  const { onAddApp } = useUserProfileActions();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const application = data.displayProfile?.application;
  if (application == null || onAddApp == null || !isInstallable(application)) return null;
  const installURL = application.custom_install_url;
  const external = installURL != null && !/^https:\/\/(\w+\.)?discord(app)?\.com\//.test(installURL);
  const button = (props?: { onContextMenu?: () => void; 'aria-expanded'?: boolean }) => (
    <Button
      buttonRef={buttonRef}
      text={i18n.ADD_APP}
      icon={external ? LinkExternalSmallIcon : PlusSmallIcon}
      // With its Copy Add App URL context menu, the button is secondary.
      variant={CAN_COPY && !isMain ? 'secondary' : 'primary'}
      size="sm"
      fullWidth={!isMain}
      onClick={() => {
        onClose?.();
        onAddApp(application, user);
      }}
      {...props}
    />
  );
  if (!CAN_COPY) return button();
  return (
    <Popout
      targetElementRef={buttonRef}
      renderPopout={({ closePopout }) => (
        <Menu
          navId="user-bot-profile-add-app"
          aria-label={i18n.ADD_APP_ACTIONS}
          onClose={closePopout}
          onSelect={undefined}
        >
          <MenuGroup>
            <MenuItem
              id="copy"
              label={i18n.COPY_ADD_APP_URL}
              action={() => void navigator.clipboard.writeText(getApplicationInstallURL(application))}
            />
          </MenuGroup>
        </Menu>
      )}
    >
      {(props) => button({ onContextMenu: () => props.onClick(), 'aria-expanded': props['aria-expanded'] })}
    </Popout>
  );
};

UserProfileAddAppButton.displayName = 'UserProfileAddAppButton';
