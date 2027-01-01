import type { APITemplate } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import {
  BaseModal,
  Divider,
  Field,
  Heading,
  ModalActionBar,
  ScrollerThin,
  Stack,
  TextInput,
  type ModalRenderProps,
} from 'discord-mana';
import { DiscordURL, MaxLength } from '@discord/core';
import { useId, useState } from 'react';
import { accountModals } from '@/features/account/modals';
import { useFormSubmit } from '@/features/modals';
import { closeLayer } from '@/features/settings';
import { ImageUpload } from '@/shared/components/ImageUpload';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { openServer } from '@/shared/lib/openServer';
import { TemplateChannels } from './TemplateChannels';
import { TemplateRoles } from './TemplateRoles';
import { TemplateSummary } from './TemplateSummary';
import styles from './UseTemplateModal.module.css';

interface UseTemplateModalProps extends ModalRenderProps {
  template: APITemplate;
}

/** Shows what a template has, and makes a server from it. */
export const UseTemplateModal = ({ template, transitionState, onClose }: UseTemplateModalProps) => {
  const headerId = useId();
  const username = useCurrentUser()?.username ?? '';
  const [icon, setIcon] = useState<string | null>(null);

  const [name, setName] = useState(() => {
    return intl.formatToPlainString(t.CREATE_SERVER_DEFAULT_SERVER_NAME_FORMAT, { username });
  });

  const { submit, fieldErrors } = useFormSubmit(async () => {
    const guild = await client.guildTemplates.use(template.code, { name, icon });

    onClose();
    closeLayer();
    void openServer(guild.id);
  });

  const cropIcon = (_image: string, file: File) => {
    void accountModals.cropImage.open({ file, shape: 'guildIcon', onCrop: setIcon });
  };

  const { channels, roles } = template.serialized_source_guild;

  return (
    <BaseModal transitionState={transitionState} onClose={onClose} size="xxl" aria-labelledby={headerId}>
      <div className={styles.columns}>
        <ScrollerThin className={styles.about} scrollbarGutter="both-edges">
          <TemplateSummary template={template} headerId={headerId} />
        </ScrollerThin>

        <div className={styles.form}>
          <ScrollerThin className={styles.scroller}>
            <Heading variant="heading-xl/semibold" className={styles.header}>
              {intl.string(t.GUILD_TEMPLATE_SETUP_DISCORD)}
            </Heading>

            <Stack gap={24}>
              <div className={styles.icon}>
                <ImageUpload
                  image={icon}
                  onChange={cropIcon}
                  aria-label={intl.string(t.GUILD_CREATE_UPLOAD_ICON_BUTTON_TEXT)}
                />
              </div>

              <TextInput
                label={intl.string(t.FORM_LABEL_SERVER_NAME)}
                helperText={intl.format(t.CREATE_SERVER_GUIDELINES, { guidelinesURL: DiscordURL.Guidelines })}
                maxLength={MaxLength.GuildName}
                value={name}
                onChange={setName}
                error={fieldErrors.name}
              />

              <Divider />

              <Field
                label={intl.string(t.GUILD_TEMPLATE_MODAL_CHANNELS_HEADER)}
                helperText={intl.string(t.GUILD_TEMPLATE_MODAL_CHANNELS_TIP)}
              >
                <TemplateChannels channels={channels ?? []} />
              </Field>

              <TemplateRoles roles={roles ?? []} guildId={template.source_guild_id} />
            </Stack>
          </ScrollerThin>
        </div>
      </div>

      <ModalActionBar
        actions={[
          { variant: 'secondary', text: intl.string(t.CLOSE), onClick: onClose },
          { variant: 'primary', text: intl.string(t.CREATE), onClick: () => void submit() },
        ]}
      />
    </BaseModal>
  );
};
