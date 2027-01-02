import { Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AppsIcon,
  AttachButton,
  CalendarPlusIcon,
  FileUpIcon,
  Menu,
  MenuItem,
  MenuSeparator,
  PollsIcon,
  Popout,
  ThreadPlusIcon,
  type MenuIconComponent,
} from 'discord-mana';
import { useRef } from 'react';
import { useListenInviteItem } from '@/features/spotify';
import { useCanCreateThreads } from '@/features/threads/hooks/useThreadPrivacy';
import { openNewThread } from '@/features/threads/lib/threadPanels';
import { messageModals } from '@/features/message-modals';
import { useCanUpload } from '@/features/composer/hooks/useCanUpload';
import { getScheduleLabels } from '@/features/composer/lib/getScheduleLabels';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import { getOpenChannelId } from '@/shared/lib/routes';
import { addUploads } from '@/features/composer/lib/uploads';

interface AttachMenuProps {
  channel: Channel;

  /** The user can't write here. They might be allowed to start threads. */
  isDisabled: boolean;

  className: string;
}

/** Without an action it's something we don't have yet. */
const renderItem = (label: string, icon: MenuIconComponent, action?: () => void) => (
  <MenuItem id={label} label={label} leadingAccessory={{ type: 'icon', icon }} action={action} />
);

/** The + in front of the text. */
export const AttachMenu = ({ channel, isDisabled, className }: AttachMenuProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { can } = usePermissions(channel.id);
  const canCreateThreads = useCanCreateThreads(channel);
  const canUpload = useCanUpload(channel);
  const listenInvite = useListenInviteItem(channel);
  const canSendPolls = !isDisabled && can(Permissions.SendPolls);

  // The input of a thread next to the channel isn't meant.
  useShortcutTarget(
    'uploadFile',
    () => {
      if (channel.id !== getOpenChannelId()) {
        return false;
      }

      inputRef.current?.click();
    },
    canUpload,
  );

  const createPoll = () => void messageModals.createPoll.open({ channel });

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={({ target }) => {
          addUploads(channel.id, [...(target.files ?? [])]);

          // So that the same file can be picked again.
          target.value = '';
        }}
      />

      <Popout
        targetElementRef={buttonRef}
        position="top"
        align="left"
        spacing={8}
        animation={Popout.Animation.NONE}
        renderPopout={({ closePopout }) => (
          <Menu
            navId="channel-attach"
            aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
            onClose={closePopout}
            onSelect={undefined}
          >
            {canUpload &&
              renderItem(intl.string(t.CHAT_ATTACH_UPLOAD_A_FILE), FileUpIcon, () => inputRef.current?.click())}

            {canCreateThreads &&
              renderItem(intl.string(t.CREATE_THREAD), ThreadPlusIcon, () => openNewThread(channel.id))}

            {canSendPolls && renderItem(intl.string(t.CREATE_POLL), PollsIcon, createPoll)}
            {!isDisabled && renderItem(intl.string(t.CHAT_ATTACH_USE_SLASH_COMMAND), AppsIcon)}
            {!isDisabled && listenInvite}

            {!isDisabled && (
              <MenuItem
                id="schedule"
                label={intl.string(t.SCHEDULED_MESSAGES_SCHEDULE_MESSAGE)}
                leadingAccessory={{ type: 'icon', icon: CalendarPlusIcon }}
              >
                {getScheduleLabels().map((label) => (
                  <MenuItem key={label} id={label} label={label} />
                ))}

                <MenuSeparator />
                <MenuItem id="custom-time" label={intl.string(t.SCHEDULED_MESSAGES_CUSTOM_DUE)} />
              </MenuItem>
            )}
          </Menu>
        )}
      >
        {(props) => (
          <AttachButton
            ref={buttonRef}
            disabled={isDisabled && !canCreateThreads}
            className={className}
            aria-expanded={props['aria-expanded']}
            onClick={props.onClick}
          />
        )}
      </Popout>
    </>
  );
};
