import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Menu, MenuItem, MoreHorizontalIcon, Popout, tokens } from 'discord-mana';
import { useRef, type ReactNode } from 'react';
import { useRelationshipItems } from '@/features/user-menu';
import { openReport } from '@/features/users';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import styles from './AppMenu.module.css';

interface AppMenuProps {
  application: Application;
}

interface ItemsProps extends AppMenuProps {
  /** To block its bot. */
  block?: ReactNode;

  onClose: () => void;
}

const Items = ({ application, block, onClose }: ItemsProps) => {
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_APP), application.id);

  return (
    <Menu
      navId="authorized-app-action-menu"
      aria-label={intl.string(t.APPLICATION_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      {block}

      <MenuItem
        id="report"
        label={intl.string(t.REPORT)}
        color="danger"
        action={() => void openReport({ name: 'application', application, entrypoint: 'authorized_apps_settings' })}
      />

      {copyId}
    </Menu>
  );
};

const BotItems = ({ bot, ...props }: ItemsProps & { bot: NonNullable<Application['bot']> }) => {
  const { block } = useRelationshipItems(bot);

  return <Items {...props} block={block} />;
};

/** What else can be done with an app. */
export const AppMenu = ({ application }: AppMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { bot } = application;

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      renderPopout={({ closePopout }) =>
        bot ? (
          <BotItems application={application} bot={bot} onClose={closePopout} />
        ) : (
          <Items application={application} onClose={closePopout} />
        )
      }
    >
      {(props) => (
        <Clickable {...props} ref={ref} className={styles.button} aria-label={intl.string(t.MORE)}>
          <MoreHorizontalIcon size="xs" color={tokens.colors.INTERACTIVE_TEXT_DEFAULT} />
        </Clickable>
      )}
    </Popout>
  );
};
