import { intl, t } from '@discord/i18n';
import { Clickable, Text, WindowLaunchIcon, type APIGuildProfile } from 'discord-mana';
import { guildModals } from '@/features/guilds';
import type { VerificationField } from '@/features/guilds/lib/verificationForm';
import { useGuildProfile } from '@/features/server-settings/hooks/useGuildProfile';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import styles from './PreviewButton.module.css';

/** Opens the form the way new members see it, with what isn't saved yet. */
export const PreviewButton = ({ fields }: { fields: VerificationField[] }) => {
  const profile = useGuildProfile(useOpenGuild().id)?.value;

  const openPreview = () => {
    if (profile) {
      guildModals.application.open({
        guild: profile as APIGuildProfile,
        form: { version: '', form_fields: fields },
        isPreview: true,
      });
    }
  };

  return (
    <Clickable className={styles.preview} onClick={openPreview}>
      <Text tag="span" variant="body-sm/semibold" color="text-brand">
        {intl.string(t.PREVIEW)}
      </Text>

      <WindowLaunchIcon size="xs" color="currentColor" />
    </Clickable>
  );
};
