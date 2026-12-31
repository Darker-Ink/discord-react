import { NotificationLevel } from '@discord-react/core';
import { MenuItem, MenuRadioItem } from 'discord-mana';

const LEVELS = [
  { level: NotificationLevel.AllMessages, label: 'All Messages' },
  { level: NotificationLevel.OnlyMentions, label: 'Only @mentions' },
  { level: NotificationLevel.Nothing, label: 'Nothing' },
];

export interface NotificationItemOptions {
  /** One of `NotificationLevel`. */
  level: number;

  onChange: (level: number) => void;

  /** What a channel does when it has no level of its own. Servers don't have one. */
  inheritedLabel?: string;
}

/** The menu item to choose what makes a sound. Menus read their children, so this can't be a component. */
export const renderNotificationItem = ({ level, onChange, inheritedLabel }: NotificationItemOptions) => {
  const inherited = inheritedLabel ? [{ level: NotificationLevel.Inherit, label: inheritedLabel }] : [];
  const options = [...inherited, ...LEVELS];

  return (
    <MenuItem
      key="notifications"
      id="notifications"
      label="Notification Settings"
      subtext={options.find((option) => option.level === level)?.label}
    >
      {options.map((option) => (
        <MenuRadioItem
          key={option.level}
          id={`notifications-${option.level}`}
          group="notifications"
          label={option.label}
          checked={option.level === level}
          action={() => onChange(option.level)}
        />
      ))}
    </MenuItem>
  );
};
