import type { APITemplate } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import { Button, Field, Text } from 'discord-mana';
import { guildModals } from '@/features/guilds/modals';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { getTemplateLink } from '@/features/server-settings/pages/template/lib/templateDraft';
import { CopyField } from '@/shared/components/CopyField';
import styles from './TemplateDetails.module.css';

interface TemplateDetailsProps {
  template: APITemplate;
  isSyncing: boolean;
  onSync: () => void;
}

/** The link of a template, and what can be done with it. */
export const TemplateDetails = ({ template, isSyncing, onSync }: TemplateDetailsProps) => {
  const { code, source_guild_id: guildId, is_dirty: isDirty, updated_at: updatedAt } = template;

  return (
    <>
      <Field label={intl.string(t.GUILD_TEMPLATES_FORM_LABEL_LINK)}>
        <CopyField value={getTemplateLink(code)} />
      </Field>

      {isDirty && (
        <Text variant="body-sm/normal" color="text-feedback-warning" className={styles.warning}>
          {intl.string(t.GUILD_TEMPLATES_UNSYNCED_WARNING)}
        </Text>
      )}

      <div className={styles.buttons}>
        {isDirty && (
          <Button
            variant="primary"
            text={intl.string(t.GUILD_TEMPLATES_SYNC_TEMPLATE)}
            loading={isSyncing}
            onClick={onSync}
          />
        )}

        <div className={styles.end}>
          <Button
            variant="critical-secondary"
            text={intl.string(t.GUILD_TEMPLATES_DELETE_TEMPLATE)}
            onClick={() => void serverSettingsModals.deleteServerTemplate.open({ guildId, code })}
          />

          <Button
            variant="secondary"
            text={intl.string(t.GUILD_TEMPLATES_PREVIEW_TEMPLATE)}
            onClick={() => void guildModals.useTemplate.open({ template })}
          />
        </div>
      </div>

      {isDirty && (
        <div className={styles.synced}>
          {intl.format(t.GUILD_TEMPLATES_LAST_SYNC, { timestamp: new Date(updatedAt) })}
        </div>
      )}
    </>
  );
};
