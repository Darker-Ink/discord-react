import { Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DiscordPermissionFlags, type DiscordPermissionName } from 'discord-mana';
import { getPermissionName } from '@/features/server-settings/pages/audit-log/lib/permissionNames';
import { usePermissionSections } from '@/features/server-settings/pages/roles/hooks/usePermissionSections';

type PermissionKey = keyof typeof Permissions;

/** In the order that Discord lists them for apps. */
const PERMISSIONS: PermissionKey[] = [
  'Administrator',
  'ManageGuild',
  'ManageRoles',
  'ManageChannels',
  'KickMembers',
  'BanMembers',
  'CreateInstantInvite',
  'ManageNicknames',
  'ChangeNickname',
  'ManageGuildExpressions',
  'CreateGuildExpressions',
  'ManageWebhooks',
  'ViewAuditLog',
  'ViewChannel',
  'ManageEvents',
  'CreateEvents',
  'ModerateMembers',
  'ViewGuildInsights',
  'ViewCreatorMonetizationAnalytics',
  'UseExternalApps',
  'SendMessages',
  'SendMessagesInThreads',
  'CreatePublicThreads',
  'CreatePrivateThreads',
  'SendTTSMessages',
  'ManageMessages',
  'ManageThreads',
  'EmbedLinks',
  'AttachFiles',
  'ReadMessageHistory',
  'MentionEveryone',
  'AddReactions',
  'UseExternalEmojis',
  'UseExternalStickers',
  'UseApplicationCommands',
  'SendVoiceMessages',
  'SendPolls',
  'PinMessages',
  'BypassSlowmode',
  'ManageOfficialMessages',
  'Connect',
  'Speak',
  'MuteMembers',
  'DeafenMembers',
  'MoveMembers',
  'UseVAD',
  'PrioritySpeaker',
  'RequestToSpeak',
  'Stream',
  'UseEmbeddedActivities',
  'UseSoundboard',
  'UseExternalSounds',
  'SetVoiceChannelStatus',
];

/** Names the permissions, split by whether they're in `permissions`. They're called like on the page of the roles. */
export const usePermissionNames = (guild: Guild, permissions: bigint) => {
  const sections = usePermissionSections(guild);

  const names = new Map<bigint, string>(
    sections.flatMap((section) => {
      return section.permissions.map(
        ({ id, title }) => [DiscordPermissionFlags[id as DiscordPermissionName], title] as const,
      );
    }),
  );

  const granted: string[] = [];
  const denied: string[] = [];

  for (const key of PERMISSIONS) {
    const bit = Permissions[key];
    const list = (permissions & bit) === bit ? granted : denied;

    list.push(names.get(bit) ?? getPermissionName(key, 'role') ?? intl.string(t.VIEW_CREATOR_MONETIZATION_ANALYTICS));
  }

  return { granted, denied };
};
