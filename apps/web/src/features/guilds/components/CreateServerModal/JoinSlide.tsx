import { intl, t } from '@discord/i18n';
import { useState, type ReactNode } from 'react';
import type { AcceptedInvite } from '@discord/core';
import { Button, Clickable, Text, TextButton, TextInput } from 'discord-mana';
import { useFocusWhenReady } from '@/features/guilds/hooks/useFocusWhenReady';
import { describeInviteError } from '@/features/guilds/lib/describeInviteError';
import { openDiscovery } from '@/features/discovery/lib/openDiscovery';
import { joinServer } from '@/features/guilds/lib/createServer';
import { useSubmit } from '@/features/modals';
import { DiscoverRow } from './DiscoverRow';
import styles from './JoinSlide.module.css';
import { SlideLayout } from './SlideLayout';

const EXAMPLES = ['hTKzmak', 'https://discord.gg/hTKzmak', 'https://discord.gg/wumpus-friends'];

interface JoinSlideProps {
  isReady: boolean;
  onJoined: (invite: AcceptedInvite) => void;
  onBack: () => void;
  onClose: () => void;
}

export const JoinSlide = ({ isReady, onJoined, onBack, onClose }: JoinSlideProps) => {
  const [invite, setInvite] = useState('');
  const [error, setError] = useState<ReactNode>();
  const inviteRef = useFocusWhenReady<HTMLInputElement>(isReady);

  const { submit, isPending } = useSubmit(
    async () => {
      setError(undefined);
      onJoined(await joinServer(invite.trim()));
    },
    undefined,
    (caught) => setError(describeInviteError(caught)),
  );

  const discover = () => {
    onClose();
    openDiscovery();
  };

  return (
    <SlideLayout
      title={intl.string(t.JOIN_SERVER_TITLE)}
      subtitle={intl.string(t.JOIN_SERVER_DESCRIPTION_NUF)}
      subtitleVariant="body-sm/normal"
      onClose={onClose}
      onSubmit={() => void submit()}
      footer={
        <>
          {/* Not a submit button, or the browser would complain about an empty field before we do. */}
          <Button
            variant="primary"
            text={intl.string(t.NUF_JOIN_SERVER_BUTTON)}
            loading={isPending}
            onClick={() => void submit()}
          />

          <TextButton variant="primary" textVariant="body-sm/medium" text={intl.string(t.BACK)} onClick={onBack} />
        </>
      }
    >
      <div className={styles.field}>
        <TextInput
          label={intl.string(t.FORM_LABEL_INVITE_LINK)}
          required
          placeholder={EXAMPLES[1]}
          value={invite}
          onChange={setInvite}
          error={error}
          inputRef={inviteRef}
        />
      </div>

      <Text variant="body-sm/medium" color="text-subtle">
        {intl.string(t.JOIN_SERVER_INVITE_EXAMPLES_HEADER)}
      </Text>

      <div className={styles.examples}>
        {EXAMPLES.map((example) => (
          <Clickable key={example} className={styles.example} onClick={() => setInvite(example)}>
            {example}
          </Clickable>
        ))}
      </div>

      <DiscoverRow onClick={discover} />
    </SlideLayout>
  );
};
