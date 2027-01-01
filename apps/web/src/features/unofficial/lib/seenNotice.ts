const KEY = 'discord-react:has-seen-unofficial-notice';

export const hasSeenNotice = () => localStorage.getItem(KEY) !== null;

export const rememberNotice = () => localStorage.setItem(KEY, String(Date.now()));
