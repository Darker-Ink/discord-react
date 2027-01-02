import { NotificationLevel } from '@discord/core';
import { intl, t } from '@discord/i18n';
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

/** Stages notify when they start, and not for messages. */
const getStageLevels = (): NotificationOption[] => [
  { level: NotificationLevel.OnlyMentions, label: intl.string(t.FORM_LABEL_LIVE_STAGES_ONLY) },
  { level: NotificationLevel.Nothing, label: intl.string(t.FORM_LABEL_NOTHING) },
];

export interface NotificationLevelOptions {
  /** One of `NotificationLevel`. */
  level: number;

  onChange: (level: number) => void;

  /** What a channel does when it has no level of its own. Servers don't have one. */
  inheritedLabel?: string;

  /** The level that is, to show it too. */
  inheritedLevel?: number;

  isStage?: boolean;
}

export interface NotificationItemOptions extends NotificationLevelOptions {
  /** Whether the level is under the label, true by default. */
  showsLevel?: boolean;

  /** More groups under the levels. */
  switches?: ReactNode;

  /** For a click on the item itself. */
  onOpenSettings?: () => void;
}

const getInheritedName = ({ inheritedLevel, isStage }: NotificationLevelOptions) => {
  const shownLevel =
    isStage && inheritedLevel === NotificationLevel.AllMessages ? NotificationLevel.OnlyMentions : inheritedLevel;

  return getLevels().find(({ level }) => level === shownLevel)?.label;
};

const getOptions = ({ inheritedLabel, isStage }: NotificationLevelOptions): NotificationOption[] => [
  ...(inheritedLabel ? [{ level: NotificationLevel.Inherit, label: inheritedLabel }] : []),
  ...(isStage ? getStageLevels() : getLevels()),
];

/** Every level to choose from, for a menu that has nothing else to choose. */
export const renderNotificationLevels = (options: NotificationLevelOptions) => {
  return getOptions(options).map(({ level, label }) => (
    <MenuRadioItem
      key={level}
      id={`notifications-${level}`}
      group="notifications"
      label={label}
      subtext={level === NotificationLevel.Inherit ? getInheritedName(options) : undefined}
      checked={level === options.level}
      action={() => options.onChange(level)}
    />
  ));
};

/** The menu item to choose what makes a sound. Menus read their children, so this can't be a component. */
export const renderNotificationItem = ({
  showsLevel = true,
  switches,
  onOpenSettings,
  ...options
}: NotificationItemOptions) => {
  const { level } = options;
  const isInherited = level === NotificationLevel.Inherit;

  const name =
    (isInherited && getInheritedName(options)) || getOptions(options).find((option) => option.level === level)?.label;

  return (
    <MenuItem
      key="notifications"
      id="notifications"
      label={intl.string(t.NOTIFICATION_SETTINGS)}
      subtext={showsLevel ? name : undefined}
      action={onOpenSettings}
    >
      <MenuGroup>{renderNotificationLevels(options)}</MenuGroup>
      {switches}
    </MenuItem>
  );
};
