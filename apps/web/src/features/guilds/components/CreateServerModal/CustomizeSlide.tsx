import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { Button, FlexJustify, Text, TextButton, TextInput } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { useFocusWhenReady } from '@/features/guilds/hooks/useFocusWhenReady';
import { createServer } from '@/features/guilds/lib/createServer';
import type { ServerTemplate } from '@/features/guilds/lib/serverTemplates';
import { useSubmit } from '@/features/modals';
import { ImageUpload } from '@/shared/components/ImageUpload';
import styles from './CustomizeSlide.module.css';
import { SlideLayout } from './SlideLayout';

const GUIDELINES_URL = 'https://discord.com/guidelines';
const GUIDELINES = <strong>Community Guidelines</strong>;

interface CustomizeSlideProps {
  template: ServerTemplate;
  username: string;
  isReady: boolean;
  onCreated: (guild: APIGuild | undefined) => void;
  onBack: () => void;
  onClose: () => void;
}

export const CustomizeSlide = ({ template, username, isReady, onCreated, onBack, onClose }: CustomizeSlideProps) => {
  const [name, setName] = useState(`${username}'s server`);
  const [icon, setIcon] = useState<string | null>(null);
  const nameRef = useFocusWhenReady<HTMLInputElement>(isReady);
  const canSubmit = name.trim() !== '';

  const { submit, isPending, error } = useSubmit(async () => {
    onCreated(await createServer({ name: name.trim(), icon, template }));
  });

  return (
    <SlideLayout
      title="Customize Your Server"
      subtitle="Give your new server a personality with a name and an icon. You can always change it later."
      contentClassName={styles.content}
      onClose={onClose}
      onSubmit={() => canSubmit && void submit()}
      footerJustify={FlexJustify.BETWEEN}
      footer={
        <>
          <Button variant="primary" type="submit" text="Create" disabled={!canSubmit} loading={isPending} />
          <TextButton variant="secondary" textVariant="body-sm/medium" text="Back" onClick={onBack} />
        </>
      }
    >
      <div className={styles.icon}>
        <ImageUpload image={icon} onChange={setIcon} aria-label="Upload a Server Icon" />
      </div>

      <TextInput
        label="Server Name"
        required
        maxLength={100}
        value={name}
        onChange={setName}
        error={error}
        inputRef={nameRef}
      />

      <Text variant="body-xs/normal" color="text-muted">
        By creating a server, you agree to Discord's <ExternalLink href={GUIDELINES_URL}>{GUIDELINES}</ExternalLink>.
      </Text>
    </SlideLayout>
  );
};
