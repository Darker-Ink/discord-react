import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BellZIcon, Menu, MenuGroup, PencilIcon } from 'discord-mana';
import { renderReminderItems } from '@/features/message-modals';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { CardButton } from './CardButton';

interface ReminderButtonProps {
  message: Message;
  isOverdue: boolean;
}

/** Changes when the reminder is. */
export const ReminderButton = ({ message, isOverdue }: ReminderButtonProps) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <Menu
      navId="message-reminder-create"
      aria-label={intl.string(t.MESSAGE_REMINDERS_CREATE)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup label={intl.string(isOverdue ? t.MESSAGE_REMINDERS_SNOOZE : t.MESSAGE_REMINDERS_REMIND_ME)}>
        {renderReminderItems(message, { isQuiet: true })}
      </MenuGroup>
    </Menu>
  ));

  return (
    <>
      <CardButton
        label={intl.string(isOverdue ? t.MESSAGE_REMINDERS_SNOOZE : t.MESSAGE_REMINDERS_EDIT)}
        icon={isOverdue ? BellZIcon : PencilIcon}
        onClick={openContextMenu}
      />

      {contextMenu}
    </>
  );
};
