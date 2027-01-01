import { navigate } from 'wouter/use-browser-location';
import { openAppLink } from '@/features/apps';
import { isDiscordAddress, readAppLink } from '@/features/apps/lib/appLink';
import { openEventDetails } from '@/features/events/lib/openEvents';
import { openInviteLink } from '@/features/invites';
import { getInviteKey } from '@/features/invites/lib/inviteText';
import { messageModals } from '@/features/message-modals';
import { openSettings } from '@/features/settings';
import { openFullProfile } from '@/features/user-profile';
import { client } from '@/shared/lib/client';
import { getGuild, getPerson } from '@/shared/lib/guildData';
import { getChannelPath, getOpenGuildId, MESSAGE_REQUESTS_PATH } from '@/shared/lib/routes';
import { goToChannel } from './goToChannel';
import { readChannelPath } from './readChannelPath';

const EVENT_PATH = /^\/events\/(\d+)\/(\d+)/;
const USER_PATH = /^\/users\/(\d+)/;
const SETTINGS_PATH = /^\/settings(\/|$)/;

const openEvent = async (guildId: string, eventId: string) => {
  const known = client.stores.scheduledEvents.getState().scheduledEvents[eventId];
  const event = known ?? (await client.scheduledEvents.load(guildId, eventId).catch(() => undefined));

  if (!event || !getGuild(guildId)) {
    return messageModals.noAccessToLink.open();
  }

  if (getOpenGuildId() !== guildId) {
    navigate(getChannelPath(guildId));
  }

  openEventDetails(event);
};

const openUser = async (userId: string) => {
  if (!getPerson(userId)) {
    await client.users.loadProfile(userId);
  }

  const user = getPerson(userId);

  if (user) {
    openFullProfile(user);
  } else {
    void messageModals.noAccessToLink.open({ kind: 'user' });
  }
};

/** What a link to something in Discord does here. Null for links that leave the app. */
export const findAppAction = (link: string): (() => unknown) | null => {
  if (getInviteKey(link)) {
    return () => openInviteLink(link);
  }

  const url = URL.canParse(link) ? new URL(link) : null;

  if (!url || !isDiscordAddress(url)) {
    return null;
  }

  const { pathname: path } = url;
  const target = readChannelPath(path);

  if (target) {
    return () => goToChannel(target);
  }

  const [, guildId, eventId] = path.match(EVENT_PATH) ?? [];

  if (guildId && eventId) {
    return () => openEvent(guildId, eventId);
  }

  const [, userId] = path.match(USER_PATH) ?? [];

  if (userId) {
    return () => openUser(userId);
  }

  if (path.startsWith(MESSAGE_REQUESTS_PATH)) {
    return () => navigate(MESSAGE_REQUESTS_PATH);
  }

  if (SETTINGS_PATH.test(path)) {
    return () => openSettings();
  }

  return readAppLink(link) ? () => openAppLink(link) : null;
};
