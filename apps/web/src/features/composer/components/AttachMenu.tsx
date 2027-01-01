import { Permissions, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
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
import { useCanCreateThreads } from '@/features/threads/hooks/useThreadPrivacy';
import { openNewThread } from '@/features/threads/lib/threadPanels';
import { messageModals } from '@/features/message-modals';
import { useCanUpload } from '@/features/composer/hooks/useCanUpload';
import { getScheduleLabels } from '@/features/composer/lib/getScheduleLabels';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { usePermissions } from '@/shared/hooks/usePermissions';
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
  const emojiPicker = useEmojiPicker(channel);
  const canCreateThreads = useCanCreateThreads(channel);
  const canUpload = useCanUpload(channel);
  const canSendPolls = !isDisabled && can(Permissions.SendPolls);

  const createPoll = () => void messageModals.createPoll.open({ channelId: channel.id, emojiPicker });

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
          <Menu navId="channel-attach" aria-label="More message options" onClose={closePopout} onSelect={undefined}>
            {canUpload && renderItem('Upload a File', FileUpIcon, () => inputRef.current?.click())}

            {canCreateThreads &&
              renderItem(intl.string(t.CREATE_THREAD), ThreadPlusIcon, () => openNewThread(channel.id))}

            {canSendPolls && renderItem('Create Poll', PollsIcon, createPoll)}
            {!isDisabled && renderItem('Use Apps', AppsIcon)}

            {!isDisabled && (
              <MenuItem
                id="schedule"
                label="Schedule Message"
                leadingAccessory={{ type: 'icon', icon: CalendarPlusIcon }}
              >
                {getScheduleLabels().map((label) => (
                  <MenuItem key={label} id={label} label={label} />
                ))}

                <MenuSeparator />
                <MenuItem id="custom-time" label="Custom..." />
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
