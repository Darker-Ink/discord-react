import {
  addProfileWidget,
  addWidgetGame,
  removeProfileWidget,
  type GameWidgetType,
  type ProfileWidget,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import { showProfileNotice } from '@/features/user-profile/lib/profileNotice';
import { client } from '@/shared/lib/client';

export const addWidget = (widget: ProfileWidget) => {
  if (client.profileWidgets.edit((widgets) => addProfileWidget(widgets, widget))) {
    showProfileNotice('widgetAdded');
  }
};

/** `key` is from `getProfileWidgetKey`. */
export const removeWidget = (key: string) => {
  if (client.profileWidgets.edit((widgets) => removeProfileWidget(widgets, key))) {
    showProfileNotice('widgetRemoved');
  }
};

export const addGame = (type: GameWidgetType, gameId: string) => {
  if (client.profileWidgets.edit((widgets) => addWidgetGame(widgets, type, { game_id: gameId }))) {
    AccessibilityAnnouncer.announce(intl.string(t.WIDGET_GAME_ADDED));
  }
};
