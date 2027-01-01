/** In the browser, a channel only shows its newest one. The desktop app is an app of its own, so it can show more. */
const MAX_PER_CHANNEL = window.desktop ? 20 : 1;

const channels = new Map<string, Notification[]>();

/** Keeps a notification to take it away once the user has seen the channel. */
export const trackNotification = (channelId: string, notification: Notification) => {
  const shown = [...(channels.get(channelId) ?? []), notification];

  shown.slice(0, -MAX_PER_CHANNEL).forEach((old) => old.close());
  channels.set(channelId, shown.slice(-MAX_PER_CHANNEL));
};

export const closeNotifications = (channelId: string) => {
  channels.get(channelId)?.forEach((notification) => notification.close());
  channels.delete(channelId);
};
