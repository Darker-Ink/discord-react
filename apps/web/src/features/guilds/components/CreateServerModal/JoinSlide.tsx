import { useState } from 'react';
import { Button, FlexJustify, Text, TextButton, TextInput } from 'discord-mana';
import { useFocusWhenReady } from '@/features/guilds/hooks/useFocusWhenReady';
import { acceptInvite } from '@/features/guilds/lib/createServer';
import { parseInviteCode } from '@/features/guilds/lib/inviteCode';
import { UserError, useSubmit } from '@/features/modals';
import { openServer } from '@/shared/lib/openServer';
import { DiscoverRow } from './DiscoverRow';
import styles from './JoinSlide.module.css';
import { SlideLayout } from './SlideLayout';

const EXAMPLES = ['hTKzmak', 'https://discord.gg/hTKzmak', 'https://discord.gg/wumpus-friends'];

interface JoinSlideProps {
  isReady: boolean;
  onDiscover?: () => void;
  onBack: () => void;
  onClose: () => void;
}

export const JoinSlide = ({ isReady, onDiscover, onBack, onClose }: JoinSlideProps) => {
  const [invite, setInvite] = useState('');
  const inviteRef = useFocusWhenReady<HTMLInputElement>(isReady);

  const { submit, isPending, error } = useSubmit(async () => {
    const code = parseInviteCode(invite);

    if (!code) {
      throw new UserError('Please enter a valid invite link or invite code.');
    }

    const accepted = await acceptInvite(code);

    if (accepted?.guild) {
      void openServer(accepted.guild.id, accepted.channel?.id);
    }
  }, onClose);

  const discover = () => {
    onClose();
    onDiscover?.();
  };

  return (
    <SlideLayout
      title="Join a Server"
      subtitle="Enter an invite below to join an existing server"
      onClose={onClose}
      onSubmit={() => void submit()}
      footerJustify={FlexJustify.BETWEEN}
      footer={
        <>
          <Button variant="primary" type="submit" text="Join Server" loading={isPending} />
          <TextButton variant="secondary" textVariant="body-sm/medium" text="Back" onClick={onBack} />
        </>
      }
    >
      <TextInput
        label="Invite link"
        required
        placeholder={EXAMPLES[1]}
        value={invite}
        onChange={setInvite}
        error={error}
        inputRef={inviteRef}
      />

      <Text className={styles.label} variant="body-sm/medium" color="text-subtle">
        Invites should look like
      </Text>

      <div className={styles.examples}>
        {EXAMPLES.map((example) => (
          <button key={example} type="button" className={styles.example} onClick={() => setInvite(example)}>
            {example}
          </button>
        ))}
      </div>

      <DiscoverRow onClick={discover} />
    </SlideLayout>
  );
};
