import { GuildSystemChannelFlags } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import { findChannel } from './auditData';
import { getAddedPermissions } from './permissionNames';
import type { AuditChange, AuditEntry } from './types';

export interface AuditTag {
  id: string;
  name: string;
  moderated: boolean;
  emoji_id: string | null;
  emoji_name: string | null;
}

/** Leaves out the changes that turned out empty. */
const withValues = (changes: AuditChange[]) =>
  changes.filter(({ oldValue, newValue }) => {
    return [oldValue, newValue].some((value) => Array.isArray(value) && value.length > 0);
  });

/** What a role can do. */
const splitPermissions = ({ oldValue, newValue }: AuditChange) =>
  withValues([
    { key: 'allow', newValue: getAddedPermissions(newValue, oldValue) },
    { key: 'deny', newValue: getAddedPermissions(oldValue, newValue) },
  ]);

/** What a channel allows or denies. What's in neither of them anymore was reset. */
const splitOverwrite = ({ key, oldValue, newValue }: AuditChange) => {
  const removed = getAddedPermissions(oldValue, newValue);

  return withValues([
    { key, newValue: getAddedPermissions(newValue, oldValue) },
    { key: 'reset', oldValue: removed, newValue: removed },
  ]);
};

const CHANNEL_FLAGS = [1, 2, 4];

const splitChannelFlags = ({ key, oldValue, newValue }: AuditChange) => {
  const before = Number(oldValue ?? 0);
  const after = Number(newValue ?? 0);

  return withValues([
    { key, newValue: CHANNEL_FLAGS.filter((flag) => flag & after & ~before) },
    { key, oldValue: CHANNEL_FLAGS.filter((flag) => flag & before & ~after), newValue: null },
  ]);
};

/** The flags switch these off, but the log says what's on. */
const SYSTEM_MESSAGES: [key: string, flag: number][] = [
  ['join_notifications', GuildSystemChannelFlags.SuppressJoinNotifications],
  ['premium_subscriptions', GuildSystemChannelFlags.SuppressPremiumSubscriptions],
  ['reminder_notifications', GuildSystemChannelFlags.SuppressGuildReminderNotifications],
  ['join_notification_replies', GuildSystemChannelFlags.SuppressJoinNotificationReplies],
];

const splitSystemMessages = ({ oldValue, newValue }: AuditChange) =>
  SYSTEM_MESSAGES.flatMap(([key, flag]) => {
    const wasOn = !(Number(oldValue) & flag);
    const isOn = !(Number(newValue) & flag);

    return wasOn === isOn ? [] : [{ key, oldValue: wasOn, newValue: isOn }];
  });

const toList = <Item>(value: unknown) => (Array.isArray(value) ? (value as Item[]) : []);

const addedTag = (tag: AuditTag) => ({ key: 'available_tag_add', newValue: tag });
const deletedTag = (tag: AuditTag) => ({ key: 'available_tag_delete', newValue: tag });

/** The tags that posts of a forum can get. */
const splitForumTags = ({ oldValue, newValue }: AuditChange): AuditChange[] => {
  const before = new Map(toList<AuditTag>(oldValue).map((tag) => [tag.id, tag]));
  const after = new Map(toList<AuditTag>(newValue).map((tag) => [tag.id, tag]));

  const edited = [...after.values()].flatMap((tag) => {
    const old = before.get(tag.id);

    const isSame =
      !old || (old.name === tag.name && old.emoji_id === tag.emoji_id && old.emoji_name === tag.emoji_name);

    return isSame ? [] : [{ key: 'available_tag_edit', oldValue: old, newValue: tag }];
  });

  return [
    ...[...after.values()].filter(({ id }) => !before.has(id)).map(addedTag),
    ...[...before.values()].filter(({ id }) => !after.has(id)).map(deletedTag),
    ...edited,
  ];
};

/** The tags of a post. They only come with their ids. */
const splitPostTags = ({ oldValue, newValue }: AuditChange, { targetId }: AuditEntry): AuditChange[] => {
  const before = toList<string>(oldValue);
  const after = toList<string>(newValue);
  const parent = findChannel(client.stores.channels.getState().channels[targetId ?? '']?.parent_id);

  const toTag = (id: string): AuditTag => {
    const unknown = { id, name: id, moderated: false, emoji_id: null, emoji_name: null };

    return parent?.available_tags?.find((tag) => tag.id === id) ?? unknown;
  };

  return [
    ...after.filter((id) => !before.includes(id)).map((id) => addedTag(toTag(id))),
    ...before.filter((id) => !after.includes(id)).map((id) => deletedTag(toTag(id))),
  ];
};

type Split = (change: AuditChange, entry: AuditEntry) => AuditChange[];

const SPLITS: Partial<Record<string, Split>> = {
  permissions: splitPermissions,
  allow: splitOverwrite,
  deny: splitOverwrite,
  system_channel_flags: splitSystemMessages,
  available_tags: splitForumTags,
  applied_tags: splitPostTags,

  flags: (change, { target }) => {
    return target === 'channel' || target === 'thread' ? splitChannelFlags(change) : [change];
  },
};

/** One change of the server can be several for people to read. */
export const expandChange: Split = (change, entry) => SPLITS[change.key]?.(change, entry) ?? [change];
