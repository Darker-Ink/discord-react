import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, Heading, Spinner, Text } from 'discord-mana';
import { useEffect } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { canInGuild, getGuildChannels } from '@/shared/lib/guildData';
import { TemplateContents } from './components/TemplateContents';
import { TemplateForm } from './components/TemplateForm';
import { useLoadTemplate } from './hooks/useLoadTemplate';
import { templateDraft } from './lib/templateDraft';
import styles from './TemplatePage.module.css';

const LoadedForm = () => {
  const { isLoading, error } = useLoadTemplate(useOpenGuild().id);

  useEffect(() => templateDraft.reset, []);

  if (error) {
    return (
      <Text variant="body-sm/normal" color="text-feedback-critical">
        {error}
      </Text>
    );
  }

  return isLoading ? <Spinner className={styles.spinner} /> : <TemplateForm />;
};

export const TemplatePage = () => {
  const guild = useOpenGuild();

  const canSeeAll = getGuildChannels(guild.id).every((channel) => {
    return canInGuild(guild, Permissions.ViewChannel, channel);
  });

  return (
    <div className={styles.page}>
      <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_TEMPLATES)}</Heading>

      <Text variant="body-sm/normal" className={styles.description}>
        {intl.format(t.GUILD_TEMPLATE_SETTINGS_DESCRIPTION, {})}
      </Text>

      <TemplateContents />
      <Divider className={styles.divider} />

      {canSeeAll ? (
        <LoadedForm />
      ) : (
        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(t.GUILD_TEMPLATES_NO_CHANNEL_ACCESS)}
        </Text>
      )}
    </div>
  );
};
