import type { SettingValues } from './valuesStore';

/** Settings that went to another group, as group id and key. */
const MOVES = [
  ['privacy/sendsTyping', 'typing/sendsTyping'],
  ['profiles/clanTags', 'names/clanTags'],
  ['layout/discoverButton', 'lists/discoverButton'],
  ['layout/unreadDirectMessages', 'lists/unreadDirectMessages'],
  ['layout/serverBanners', 'lists/serverBanners'],
  ['layout/memberCount', 'lists/memberCount'],
  ['layout/hidesMutedChannels', 'lists/hidesMutedChannels'],
].map((ids) => ids.map((id) => id.split('/')));

/** Keeps what the user chose before the settings were moved. */
export const moveValues = (saved: SettingValues): SettingValues => {
  const values = structuredClone(saved);

  for (const [[oldGroup, oldKey], [group, key]] of MOVES) {
    const value = values[oldGroup]?.[oldKey];

    if (value !== undefined) {
      values[group] = { [key]: value, ...values[group] };
      delete values[oldGroup][oldKey];
    }
  }

  return values;
};
