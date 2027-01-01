import { GuildOnboardingMode, type APIGuild } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** For accounts with multi-factor authentication. The others have to type the name. */
export const deleteServer = defineConfirm(({ guild }: { guild: Pick<APIGuild, 'id' | 'name'> }) => ({
  title: `Delete '${guild.name}'`,
  subtitle: (
    <>
      Are you sure you want to delete <strong>{guild.name}</strong>? This action cannot be undone.
    </>
  ),
  confirmText: 'Delete Server',
  onConfirm: () => client.guilds.delete(guild.id),
}));

/** Only asked when the server is in Server Discovery. */
export const disableCommunity = defineConfirm(({ guild }: { guild: Pick<APIGuild, 'id' | 'features'> }) => ({
  title: 'Are you sure?',
  subtitle: 'Disabling Community will also remove your server from Server Discovery.',
  confirmText: 'Confirm',
  cancelText: 'Never Mind',

  onConfirm: () =>
    client.guilds.update(guild.id, { features: guild.features.filter((feature) => String(feature) !== 'COMMUNITY') }),
}));

export const deleteServerTemplate = defineConfirm(({ guildId, code }: { guildId: string; code: string }) => ({
  title: 'Delete Template',
  subtitle: 'Are you sure you want to delete your template? This will prevent anyone with the link from using it.',
  confirmText: 'Delete Template',
  onConfirm: () => client.guildTemplates.delete(guildId, code),
}));

export const deleteSoundboardSound = defineConfirm(
  ({ guildId, sound }: { guildId: string; sound: { sound_id: string; name: string } }) => ({
    title: `Delete '${sound.name}'`,
    subtitle: (
      <>
        Are you sure you want to delete <strong>{sound.name}</strong>? This action cannot be undone.
      </>
    ),
    confirmText: 'Delete',
    onConfirm: () => client.expressions.deleteSound(guildId, sound.sound_id),
  }),
);

export const enableAdvancedOnboarding = defineConfirm(({ guildId }: { guildId: string }) => ({
  title: 'Advanced Server Setup',
  subtitle:
    'Have an advanced server setup? Enable this mode to meet requirements via Default Channels and Questions combined.',
  confirmText: 'Enable',
  variant: 'primary',
  onConfirm: () => client.community.updateOnboarding(guildId, { mode: GuildOnboardingMode.OnboardingAdvanced }),
}));

export const disableAdvancedOnboarding = defineConfirm(({ guildId }: { guildId: string }) => ({
  title: 'Disable Advanced Server Setup',
  subtitle: 'Return to the regular requirements where at least one Default Channel must be chattable.',
  confirmText: 'Disable',
  variant: 'primary',
  onConfirm: () => client.community.updateOnboarding(guildId, { mode: GuildOnboardingMode.OnboardingDefault }),
}));

/** Questions with this many answers are shown as a dropdown. */
const DROPDOWN_ANSWERS = 13;

/** Shown when adding the answer that makes a question a dropdown. */
export const answersToDropdown = defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
  title: 'Changing answers to a dropdown',
  subtitle: `When adding ${DROPDOWN_ANSWERS} or more answers to a question, we show them to members as dropdown options without descriptions.`,
  confirmText: 'Okay',
  variant: 'primary',
  onConfirm,
}));

export const entireServerExclusive = defineAlert(() => ({
  title: 'Make entire server exclusive',
  subtitle:
    'After saving this change, only admins and server subscribers can view channels and send messages on your server.',
  buttonText: 'Got It',
}));
