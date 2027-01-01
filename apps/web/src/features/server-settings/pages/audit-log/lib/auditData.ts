import type {
  APIApplicationCommand,
  APIAutoModerationRule,
  APIGuildIntegration,
  APIGuildScheduledEvent,
  APIChannel,
  APIUser,
  APIWebhook,
} from 'discord-api-types/v10';
import type { Guild } from '@discord/core';
import { client } from '@/shared/lib/client';
import { getChannelLabel } from '@/shared/lib/channels';
import type { AuditEntry, AuditTarget } from './types';

/** What the entries talk about, as far as the server sends it along. */
export interface AuditData {
  guild: Guild;
  users: ReadonlyMap<string, APIUser>;
  integrations: Partial<APIGuildIntegration>[];
  webhooks: APIWebhook[];
  events: (APIGuildScheduledEvent & { guild_scheduled_event_exceptions?: { event_exception_id: string }[] })[];
  rules: APIAutoModerationRule[];
  threads: APIChannel[];
  commands: APIApplicationCommand[];

  /** The names of what's gone, from the entries about its deletion. */
  deletedNames: ReadonlyMap<string, string>;
}

export const getDeletedKey = (target: AuditTarget, id: string | null) => `${target}:${id}`;

const hasHash = (type: unknown) => type === 0 || type === 5;

/** The name that each deleted thing had. */
export const findDeletedNames = (entries: AuditEntry[]) =>
  entries.flatMap(({ kind, target, targetId, changes }): [string, string][] => {
    const name = changes.find(({ key }) => key === 'name' || key === 'title')?.oldValue;

    if (kind !== 'delete' || typeof name !== 'string') {
      return [];
    }

    const isChannel = target === 'channel' || target === 'channelOverwrite';
    const type = changes.find(({ key }) => key === 'type')?.oldValue;

    return [[getDeletedKey(target, targetId), isChannel && hasHash(type) ? `#${name}` : name]];
  });

export const findUser = ({ users }: AuditData, id: unknown) => {
  return client.stores.users.getState().users[String(id)] ?? users.get(String(id));
};

export const findChannel = (id: unknown) => client.stores.channels.getState().channels[String(id)];

export const findChannelName = (id: unknown) => {
  const channel = findChannel(id);

  return channel && getChannelLabel(channel);
};

export const findRoleName = ({ guild }: AuditData, id: unknown) => guild.roles[String(id)]?.name;
