import { intl, t } from '@discord/i18n';
import { Button, Stack, Text, TextArea, TextInput } from 'discord-mana';
import { useState } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useGuildTemplate } from '@/features/server-settings/pages/template/hooks/useGuildTemplate';
import { useTemplateActions } from '@/features/server-settings/pages/template/hooks/useTemplateActions';
import {
  isNameLongEnough,
  templateDraft,
  toTemplateValues,
} from '@/features/server-settings/pages/template/lib/templateDraft';
import { TemplateDetails } from './TemplateDetails';
import styles from './TemplateForm.module.css';

const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 120;

export const TemplateForm = () => {
  const { id } = useOpenGuild();
  const template = useGuildTemplate(id);
  const { name, description } = templateDraft.useValues(toTemplateValues(template));
  const { create, sync, isCreating, isSyncing, fieldErrors, error } = useTemplateActions(id);
  const [isTyping, setTyping] = useState(false);
  const isTooShort = !isTyping && name.length > 0 && !isNameLongEnough(name);

  return (
    <Stack gap={20}>
      <TextInput
        label={intl.string(t.GUILD_TEMPLATES_FORM_LABEL_NAME)}
        required
        autoFocus
        placeholder={intl.string(t.GUILD_TEMPLATES_FORM_PLACEHOLDER_NAME)}
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChange={(value) => templateDraft.change({ name: value })}
        onFocus={() => setTyping(true)}
        onBlur={() => setTyping(false)}
        error={isTooShort ? intl.string(t.GUILD_TEMPLATES_FORM_NAME_TOO_SHORT_ERROR) : fieldErrors.name}
      />

      <TextArea
        label={intl.string(t.GUILD_TEMPLATES_FORM_LABEL_DESCRIPTION)}
        placeholder={intl.string(t.GUILD_TEMPLATES_FORM_PLACEHOLDER_DESCRIPTION)}
        maxLength={MAX_DESCRIPTION_LENGTH}
        value={description}
        onChange={(value) => templateDraft.change({ description: value })}
        error={fieldErrors.description}
      />

      {template ? (
        <TemplateDetails template={template} isSyncing={isSyncing} onSync={() => sync(template.code)} />
      ) : (
        <Button
          variant="primary"
          text={intl.string(t.GUILD_TEMPLATES_CREATE_LINK)}
          loading={isCreating}
          disabled={!isNameLongEnough(name)}
          onClick={() => create({ name, description })}
        />
      )}

      {error && (
        <Text variant="body-sm/normal" color="text-feedback-critical" className={styles.error}>
          {error}
        </Text>
      )}
    </Stack>
  );
};
