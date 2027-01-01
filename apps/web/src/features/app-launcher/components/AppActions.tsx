import type { APIProfileApplication } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import {
  Clickable,
  LinkIcon,
  Menu,
  MenuGroup,
  MenuItem,
  MoreHorizontalIcon,
  Popout,
  showToast,
  tokens,
} from 'discord-mana';
import { useRef } from 'react';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import { getAddLink, hasAddLink } from '@/features/app-launcher/lib/addLink';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { addApp } from '@/features/apps';
import { useManageAppItems } from '@/features/commands';
import { openReport } from '@/features/users';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import styles from './AppActions.module.css';

interface AppActionsProps {
  app: LauncherApp;
  canReport: boolean;
}

const MoreMenu = ({ app, canReport, onClose }: AppActionsProps & { onClose: () => void }) => {
  const { channel, close } = useLauncher();
  const manageItems = useManageAppItems(app, channel.guild_id, close);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_APP), app.id);

  const report = () => {
    void openReport({
      name: 'application',
      application: app as never,
      guildId: channel.guild_id,
      channelId: channel.id,
      entrypoint: 'app_launcher',
    });
  };

  return (
    <Menu
      navId="app-details-more-menu"
      aria-label={intl.string(t.PROFILE_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {hasAddLink(app) && (
          <MenuItem
            id="add-app"
            label={intl.string(t.APPLICATION_ADD_BUTTON)}
            action={() => addApp(app as unknown as APIProfileApplication)}
          />
        )}

        {manageItems}
      </MenuGroup>

      <MenuGroup>
        {canReport && (
          <MenuItem id="report-app" color="danger" label={intl.string(t.APPLICATION_REPORT_BUTTON)} action={report} />
        )}
      </MenuGroup>

      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};

/** What can be done with an app besides using it. */
export const AppActions = ({ app, canReport }: AppActionsProps) => {
  const moreRef = useRef<HTMLDivElement>(null);

  const copyLink = async () => {
    await navigator.clipboard.writeText(getAddLink(app));
    showToast({ text: intl.string(t.COPIED_LINK), variant: 'success' });
  };

  return (
    <div className={styles.actions}>
      <Clickable className={styles.button} aria-label={intl.string(t.COPY_LINK)} onClick={() => void copyLink()}>
        <LinkIcon size="sm" color={tokens.colors.INTERACTIVE_TEXT_ACTIVE} />
      </Clickable>

      <Popout
        targetElementRef={moreRef}
        position="bottom"
        align="right"
        renderPopout={({ closePopout }) => <MoreMenu app={app} canReport={canReport} onClose={closePopout} />}
      >
        {(props) => (
          <Clickable {...props} ref={moreRef} className={styles.button} aria-label={intl.string(t.MORE)}>
            <MoreHorizontalIcon size="sm" color={tokens.colors.INTERACTIVE_TEXT_ACTIVE} />
          </Clickable>
        )}
      </Popout>
    </div>
  );
};
