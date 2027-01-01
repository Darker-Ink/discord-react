import { intl, t } from '@discord/i18n';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { getVerificationOptions } from '@/features/server-settings/pages/safety/lib/levels';
import { saveQuietly } from '@/features/server-settings/pages/safety/lib/saveSafety';
import { LevelSection } from './LevelSection';

export const VerificationLevel = () => {
  const guild = useOpenGuild();

  return (
    <LevelSection
      title={intl.string(t.FORM_LABEL_VERIFICATION_LEVEL)}
      description={intl.format(t.FORM_HELP_VERIFICATION_LEVEL, {})}
      selectTitle={intl.string(t.FORM_LABEL_VERIFICATION_LEVEL_CHANGE)}
      levels={getVerificationOptions(guild)}
      value={guild.verification_level}
      onChange={(level) => saveQuietly(guild.id, { verification_level: level })}
    />
  );
};
