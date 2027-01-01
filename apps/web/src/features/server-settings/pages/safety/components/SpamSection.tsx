import { intl, t } from '@discord/i18n';
import { GuildVerificationLevel } from 'discord-api-types/v10';
import { ChevronSmallRightIcon, EnvelopeIcon, MobilePhoneIcon } from 'discord-mana';
import { guildModals } from '@/features/guilds';
import { getVerificationLevels } from '@/features/guilds/lib/verificationLevels';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { AlwaysOnCard } from './AlwaysOnCard';
import { SafetyCard } from './SafetyCard';
import { SafetyItem } from './SafetyItem';
import { ValuePill } from './ValuePill';
import styles from './SpamSection.module.css';

const VerificationCard = () => {
  const guild = useOpenGuild();
  const level = guild.verification_level;
  const Icon = level === GuildVerificationLevel.VeryHigh ? MobilePhoneIcon : EnvelopeIcon;

  return (
    <SafetyCard onClick={() => void guildModals.verificationLevel.open({ guild, isCommunity: true })}>
      <SafetyItem
        title={intl.string(t.FORM_LABEL_VERIFICATION_LEVEL)}
        description={intl.string(t.GUILD_SETTINGS_SAFETY_VERIFICATION_DESCRIPTION)}
        control={<ChevronSmallRightIcon className={styles.caret} color="currentColor" />}
      >
        <ValuePill>
          <Icon size="xs" color="currentColor" />
          {level !== GuildVerificationLevel.None && getVerificationLevels()[level].name}
        </ValuePill>
      </SafetyItem>
    </SafetyCard>
  );
};

export const SpamSection = () => (
  <>
    <VerificationCard />

    <AlwaysOnCard
      title={intl.string(t.GUILD_SETTINGS_SAFETY_SPAM_SUSPICIOUS_DMS)}
      description={intl.string(t.GUILD_SETTINGS_SAFETY_SPAM_SUSPICIOUS_DMS_DESCRIPTION)}
    />

    <AlwaysOnCard
      title={intl.string(t.GUILD_SETTINGS_SAFETY_SPAM_DM_NON_FRIENDS)}
      description={intl.string(t.GUILD_SETTINGS_SAFETY_SPAM_DM_NON_FRIENDS_DESCRIPTION)}
    />

    <AlwaysOnCard title={intl.string(t.GUILD_SETTINGS_SAFETY_SPAM_SUSPICIOUS_LINKS)} />
    <AlwaysOnCard title={intl.string(t.GUILD_SETTINGS_SAFETY_SPAM_DM_SUSPCIOUS_MESSAGES)} />
  </>
);
