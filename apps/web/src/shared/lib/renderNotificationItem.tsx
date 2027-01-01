import { NotificationLevel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuGroup, MenuItem, MenuRadioItem } from 'discord-mana';
import type { ReactNode } from 'react';

interface NotificationOption {
  level: number;
  label: ReactNode;
}

const getLevels = (): NotificationOption[] => [
  { level: NotificationLevel.AllMessages, label: intl.string(t.FORM_LABEL_ALL_MESSAGES) },
  { level: NotificationLevel.OnlyMentions, label: intl.format(t.FORM_LABEL_ONLY_MENTIONS, {}) },
  { level: NotificationLevel.Nothing, label: intl.string(t.FORM_LABEL_NOTHING) },
];

export interface NotificationItemOptions {
  /** One of `NotificationLevel`. */
  level: number;

  onChange: (level: number) => void;

  /** What a channel does when it has no level of its own. Servers don't have one. */
  inheritedLabel?: string;

  /** The level that is, to show it too. */
  inheritedLevel?: number;

  /** Whether the level is under the label, true by default. */
  showsLevel?: boolean;

  /** More groups under the levels. */
  switches?: ReactNode;

  /** For a click on the item itself. */
  onOpenSettings?: () => void;
}

/** The menu item to choose what makes a sound. Menus read their children, so this can't be a component. */
export const renderNotificationItem = ({
  level,
  onChange,
  inheritedLabel,
  inheritedLevel,
  showsLevel = true,
  switches,
  onOpenSettings,
}: NotificationItemOptions) => {
  const levels = getLevels();
  const inherited = inheritedLabel ? [{ level: NotificationLevel.Inherit, label: inheritedLabel }] : [];
  const options: NotificationOption[] = [...inherited, ...levels];
  const inheritedName = levels.find((option) => option.level === inheritedLevel)?.label;
  const isInherited = level === NotificationLevel.Inherit;
  const name = (isInherited && inheritedName) || options.find((option) => option.level === level)?.label;

  return (
    <MenuItem
      key="notifications"
      id="notifications"
      label={intl.string(t.NOTIFICATION_SETTINGS)}
      subtext={showsLevel ? name : undefined}
      action={onOpenSettings}
    >
      <MenuGroup>
        {options.map((option) => (
          <MenuRadioItem
            key={option.level}
            id={`notifications-${option.level}`}
            group="notifications"
            label={option.label}
            subtext={option.level === NotificationLevel.Inherit ? inheritedName : undefined}
            checked={option.level === level}
            action={() => onChange(option.level)}
          />
        ))}
      </MenuGroup>

      {switches}
    </MenuItem>
  );
};
