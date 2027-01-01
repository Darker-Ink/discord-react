import { GuildOnboardingMode, type APIGuild } from 'discord-api-types/v10';
import { intl, t } from '@discord-react/intl';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** For accounts with multi-factor authentication. The others have to type the name. */
export const deleteServer = defineConfirm(({ guild }: { guild: Pick<APIGuild, 'id' | 'name'> }) => ({
  title: intl.formatToPlainString(t.DELETE_SERVER_TITLE, { name: guild.name }),
  subtitle: intl.format(t.DELETE_SERVER_BODY, { name: guild.name }),
  confirmText: intl.string(t.DELETE_SERVER),
  onConfirm: () => client.guilds.delete(guild.id),
}));

/** Only asked when the server is in Server Discovery. */
export const disableCommunity = defineConfirm(({ guild }: { guild: Pick<APIGuild, 'id' | 'features'> }) => ({
  title: intl.string(t.GUILD_SETTINGS_COMMUNITY_DISABLE_PUBLIC_CONFIRM_DEFAULT_TITLE),
  subtitle: intl.string(t.GUILD_SETTINGS_DISCOVERY_DISABLE_PUBLIC_CONFIRM_TEXT),
  confirmText: intl.string(t.CONFIRM),
  cancelText: intl.string(t.NEVERMIND),

  onConfirm: () =>
    client.guilds.update(guild.id, { features: guild.features.filter((feature) => String(feature) !== 'COMMUNITY') }),
}));

export const deleteServerTemplate = defineConfirm(({ guildId, code }: { guildId: string; code: string }) => ({
  title: intl.string(t.GUILD_TEMPLATES_DELETE_TEMPLATE),
  subtitle: intl.string(t.GUILD_TEMPLATES_DELETE_DESCRIPTION),
  confirmText: intl.string(t.GUILD_TEMPLATES_DELETE_TEMPLATE),
  onConfirm: () => client.guildTemplates.delete(guildId, code),
}));

export const deleteSoundboardSound = defineConfirm(
  ({ guildId, sound }: { guildId: string; sound: { sound_id: string; name: string } }) => ({
    title: intl.formatToPlainString(t.GUILD_SETTINGS_SOUNDBOARD_DELETE_SOUND_TITLE, { soundName: sound.name }),
    subtitle: intl.format(t.GUILD_SETTINGS_SOUNDBOARD_DELETE_SOUND_BODY, { soundName: sound.name }),
    confirmText: intl.string(t.DELETE),
    onConfirm: () => client.expressions.deleteSound(guildId, sound.sound_id),
  }),
);

export const enableAdvancedOnboarding = defineConfirm(({ guildId }: { guildId: string }) => ({
  title: intl.string(t.ONBOARDING_ADVANCED_MODE_HEADER),
  subtitle: intl.string(t.ONBOARDING_ADVANCED_MODE_DESCRIPTION),
  confirmText: intl.string(t.ONBOARDING_ADVANCED_MODE_ENABLE),
  variant: 'primary',
  onConfirm: () => client.community.updateOnboarding(guildId, { mode: GuildOnboardingMode.OnboardingAdvanced }),
}));

export const disableAdvancedOnboarding = defineConfirm(({ guildId }: { guildId: string }) => ({
  title: intl.string(t.ONBOARDING_DEFAULT_MODE_HEADER),
  subtitle: intl.string(t.ONBOARDING_DEFAULT_MODE_DESCRIPTION),
  confirmText: intl.string(t.DISABLE),
  variant: 'primary',
  onConfirm: () => client.community.updateOnboarding(guildId, { mode: GuildOnboardingMode.OnboardingDefault }),
}));

/** Questions with this many answers are shown as a dropdown. */
const DROPDOWN_ANSWERS = 13;

/** Shown when adding the answer that makes a question a dropdown. */
export const answersToDropdown = defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
  title: intl.string(t.ONBOARDING_PROMPT_THRESHOLD_ALERT_TITLE),

  subtitle: intl.formatToPlainString(t.ONBOARDING_PROMPT_THRESHOLD_ALERT_DESCRIPTION, {
    thresholdCount: DROPDOWN_ANSWERS,
  }),

  confirmText: intl.string(t.OKAY),
  variant: 'primary',
  onConfirm,
}));

export const entireServerExclusive = defineAlert(() => ({
  title: intl.string(t.GUILD_ROLE_SUBSCRIPTION_FORMAT_ALL_CHANNELS_DIALOG_TITLE),
  subtitle: intl.string(t.GUILD_ROLE_SUBSCRIPTION_FORMAT_ALL_CHANNELS_DIALOG_TEXT),
  buttonText: intl.string(t.GOT_IT),
}));
