import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Button,
  FlagIcon,
  IconButton,
  LinkIcon,
  Menu,
  MenuGroup,
  MenuItem,
  MoreHorizontalIcon,
  PlusLargeIcon,
  Popout,
  type APIProfileApplication,
} from 'discord-mana';
import { useRef } from 'react';
import { hasAddLink } from '@/features/app-launcher/lib/addLink';
import { addApp } from '@/features/apps';
import { copyAppLink } from '@/features/discovery/lib/appLinks';
import { openReport } from '@/features/users';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import styles from './AppButtons.module.css';

/** With less room there are less words, and the link is in the menu. */
export type AppButtonsWidth = 'wide' | 'small' | 'tiny';

interface AppButtonsProps {
  app: DirectoryApplication;
  size: 'sm' | 'md';
  width: AppButtonsWidth;
}

interface MoreMenuProps {
  app: DirectoryApplication;
  hasLink: boolean;
  onClose: () => void;
}

const MoreMenu = ({ app, hasLink, onClose }: MoreMenuProps) => (
  <Menu
    navId="application-directory-profile"
    aria-label={intl.string(t.APP_DIRECTORY_PROFILE_UTILITIES_A11Y_LABEL)}
    onClose={onClose}
    onSelect={undefined}
  >
    {hasLink && (
      <MenuGroup>
        <MenuItem
          id="copy"
          label={intl.string(t.APP_DIRECTORY_PROFILE_SHARE_BUTTON)}
          leadingAccessory={{ type: 'icon', icon: LinkIcon }}
          action={() => void copyAppLink(app.id)}
        />
      </MenuGroup>
    )}

    <MenuGroup>
      <MenuItem
        id="report"
        label={intl.string(t.REPORT_APP)}
        color="danger"
        leadingAccessory={{ type: 'icon', icon: FlagIcon }}
        action={() =>
          void openReport({ name: 'application', application: app as never, entrypoint: 'app_directory' } as never)
        }
      />
    </MenuGroup>

    <MenuGroup>{useCopyIdItem(intl.string(t.COPY_ID_APPLICATION), app.id)}</MenuGroup>
  </Menu>
);

export const AppButtons = ({ app, size, width }: AppButtonsProps) => {
  const moreRef = useRef<HTMLButtonElement>(null);
  const isWide = width === 'wide';
  const canAdd = hasAddLink(app);
  const add = () => addApp(app as unknown as APIProfileApplication);

  return (
    <div className={styles.buttons}>
      {width === 'tiny' ? (
        <IconButton
          variant="primary"
          size={size}
          icon={PlusLargeIcon}
          aria-label={intl.string(t.APPLICATION_ADD_BUTTON)}
          disabled={!canAdd}
          onClick={add}
        />
      ) : (
        <Button
          variant="primary"
          size={size}
          text={intl.string(isWide ? t.APPLICATION_ADD_BUTTON : t.APP_DIRECTORY_ADD_SHORT)}
          disabled={!canAdd}
          onClick={add}
        />
      )}

      {isWide && (
        <IconButton
          variant="secondary"
          size={size}
          icon={LinkIcon}
          aria-label={intl.string(t.APP_DIRECTORY_PROFILE_SHARE_BUTTON)}
          onClick={() => void copyAppLink(app.id)}
        />
      )}

      <Popout
        targetElementRef={moreRef}
        position="left"
        align="top"
        animation={Popout.Animation.NONE}
        renderPopout={({ closePopout }) => <MoreMenu app={app} hasLink={!isWide} onClose={closePopout} />}
      >
        {(props) => (
          <IconButton
            {...props}
            buttonRef={moreRef}
            variant="secondary"
            size={size}
            icon={MoreHorizontalIcon}
            aria-label={intl.string(t.MORE)}
          />
        )}
      </Popout>
    </div>
  );
};
