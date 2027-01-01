import { DiscordURL, MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { Button, Stack, Text, TextButton, TextInput } from 'discord-mana';
import { accountModals } from '@/features/account/modals';
import { useFocusWhenReady } from '@/features/guilds/hooks/useFocusWhenReady';
import { createServer } from '@/features/guilds/lib/createServer';
import type { ServerTemplate } from '@/features/guilds/lib/serverTemplates';
import { useFormSubmit } from '@/features/modals';
import { ImageUpload } from '@/shared/components/ImageUpload';
import styles from './CustomizeSlide.module.css';
import { SlideLayout } from './SlideLayout';

interface CustomizeSlideProps {
  template: ServerTemplate;
  username: string;
  isReady: boolean;
  onCreated: (guild: APIGuild | undefined) => void;
  onBack: () => void;
  onClose: () => void;
}

export const CustomizeSlide = ({ template, username, isReady, onCreated, onBack, onClose }: CustomizeSlideProps) => {
  const [name, setName] = useState(() =>
    intl.formatToPlainString(t.CREATE_SERVER_DEFAULT_SERVER_NAME_FORMAT, { username }),
  );

  const [icon, setIcon] = useState<string | null>(null);
  const nameRef = useFocusWhenReady<HTMLInputElement>(isReady);
  const canSubmit = name !== '';

  const { submit, isPending, fieldErrors, error } = useFormSubmit(async () => {
    onCreated(await createServer({ name, icon, template }));
  });

  const formError = error ?? fieldErrors.icon;

  const cropIcon = (_image: string, file: File) => {
    void accountModals.cropImage.open({ file, shape: 'guildIcon', onCrop: setIcon });
  };

  return (
    <SlideLayout
      title={intl.string(t.NUF_CREATE_SERVER_CUSTOMIZE_HEADER)}
      subtitle={intl.string(t.NUF_CREATE_SERVER_CUSTOMIZE_SUBHEADER)}
      className={styles.slide}
      contentClassName={styles.content}
      onClose={onClose}
      onSubmit={() => canSubmit && void submit()}
      footer={
        <Stack direction="horizontal" align="center" justify="space-between" fullWidth>
          <TextButton variant="secondary" text={intl.string(t.BACK)} onClick={onBack} />

          <Button
            variant="primary"
            type="submit"
            text={intl.string(t.CREATE)}
            disabled={!canSubmit}
            loading={isPending}
          />
        </Stack>
      }
    >
      <div className={styles.icon}>
        <ImageUpload
          image={icon}
          onChange={cropIcon}
          aria-label={intl.string(t.GUILD_CREATE_UPLOAD_ICON_BUTTON_TEXT)}
        />
      </div>

      <Stack gap={16}>
        <TextInput
          label={intl.string(t.FORM_LABEL_SERVER_NAME)}
          required
          maxLength={MaxLength.GuildName}
          value={name}
          onChange={setName}
          error={fieldErrors.name}
          inputRef={nameRef}
        />

        <Text className={styles.guidelines} variant="body-xs/normal" color="text-muted">
          {intl.format(t.CREATE_SERVER_GUIDELINES, { guidelinesURL: DiscordURL.Guidelines })}
        </Text>
      </Stack>

      {formError && (
        <Text variant="body-xs/normal" color="text-feedback-critical">
          {formError}
        </Text>
      )}
    </SlideLayout>
  );
};
