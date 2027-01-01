import { ApplicationCommandType } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import { findChannelName, findRoleName, findUser, getDeletedKey, type AuditData } from './auditData';
import type { AuditEntry, AuditTarget } from './types';

type FindName = (data: AuditData, id: string, entry: AuditEntry) => string | undefined;

const byId = <Item extends { id?: string }>(items: Item[], id: string) => items.find((item) => item.id === id);

const findCommandName: FindName = ({ commands, integrations }, id, { options }) => {
  // The permissions of a whole app.
  if (id === options.application_id) {
    return integrations.find(({ application }) => application?.id === id)?.name ?? id;
  }

  const command = byId(commands, id);

  // A space without a width keeps the slash from becoming a part of the name.
  return command && (command.type === ApplicationCommandType.ChatInput ? `/\u2060${command.name}` : command.name);
};

const findEventName: FindName = ({ events }, id) => byId(events, id)?.name;

const NAMES: Partial<Record<AuditTarget, FindName>> = {
  channel: (_, id) => findChannelName(id),
  channelOverwrite: (_, id) => findChannelName(id),
  voiceChannelStatus: (_, id) => findChannelName(id),
  thread: ({ threads }, id) => byId(threads, id)?.name ?? undefined,
  role: findRoleName,

  user: (data, id) => {
    const user = findUser(data, id);

    return user && getUserTag(user);
  },

  integration: ({ integrations }, id) => byId(integrations, id)?.name,
  webhook: ({ webhooks }, id) => byId(webhooks, id)?.name ?? undefined,
  autoModerationRule: ({ rules }, id) => byId(rules, id)?.name,
  applicationCommand: findCommandName,
  guildScheduledEvent: findEventName,
  guildScheduledEventException: findEventName,
  homeSettings: () => intl.string(t.SERVER_GUIDE),

  emoji: ({ guild }, id) => {
    return guild.emojis.find((emoji) => emoji.id === id)?.name ?? undefined;
  },

  sticker: ({ guild }, id) => {
    return guild.stickers.find((sticker) => sticker.id === id)?.name;
  },

  stageInstance: ({ guild }, id) => {
    return Object.values(client.stores.stageInstances.getState().stageInstances).find((stage) => {
      return stage.guild_id === guild.id && stage.id === id;
    })?.topic;
  },
};

/** Which change has the name of something that's nowhere else. */
const NAME_KEYS: Partial<Record<AuditTarget, string>> = {
  user: 'nick',
  onboardingPrompt: 'title',
  invite: 'code',
  integration: 'type',
  stageInstance: 'topic',
  voiceChannelStatus: 'status',
};

const GUILD_TARGETS: ReadonlySet<AuditTarget> = new Set([
  'guild',
  'guildProfile',
  'guildOnboarding',
  'guildMemberVerification',
]);

/** What the title calls the thing that was changed. At the worst it's the id. */
export const getTargetName = (entry: AuditEntry, data: AuditData): string => {
  const { target, targetId, changes } = entry;

  if (GUILD_TARGETS.has(target)) {
    return data.guild.name;
  }

  const change = changes.find(({ key }) => key === (NAME_KEYS[target] ?? 'name'));

  const name =
    (targetId && NAMES[target]?.(data, targetId, entry)) ||
    data.deletedNames.get(getDeletedKey(target, targetId)) ||
    ((change?.newValue || change?.oldValue) as string | undefined);

  if (name === '' && target === 'onboardingPrompt') {
    return intl.string(t.GUILD_SETTINGS_AUDIT_LOG_ROLE_PROMPT_EMPTY_VALUE);
  }

  return String(name ?? targetId ?? '');
};
