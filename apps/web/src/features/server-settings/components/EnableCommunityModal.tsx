import { useState } from 'react';
import { Anchor, Checkbox, Field, MultiStepModal, type ModalRenderProps, type MultiStepModalStep } from 'discord-mana';
import {
  CREATE_CHANNEL,
  enableCommunity,
  getMissingSettings,
  type CommunityGuild,
  type EveryoneRole,
} from '@/features/server-settings/lib/communitySetup';
import type { ChannelSummary } from '@/shared/lib/channels';
import { helpArticle } from '@/shared/lib/helpArticle';
import { CommunityChannelsStep } from './CommunityChannelsStep';
import { CommunityDefaultsStep } from './CommunityDefaultsStep';
import { CommunitySafetyStep } from './CommunitySafetyStep';

interface EnableCommunityModalProps extends ModalRenderProps {
  guild: CommunityGuild;
  everyoneRole: EveryoneRole;

  /** In the order they're listed. */
  channels: ChannelSummary[];
}

const ARTWORK_URL =
  'https://cdn.discordapp.com/assets/content/3956ff6cb15230c8f21653fee2a8cea719aebeb9dceda42ac326d0e4bccff159.svg';

/** Turns a server into a community server. Steps with nothing to change are left out. */
export const EnableCommunityModal = ({ guild, everyoneRole, channels, ...props }: EnableCommunityModalProps) => {
  const [missing] = useState(() => getMissingSettings(guild, everyoneRole));
  const [stepKey, setStepKey] = useState('intro');
  const [hasAgreed, setHasAgreed] = useState(false);

  const [communityChannels, setCommunityChannels] = useState({
    rulesChannelId: CREATE_CHANNEL as string | null,
    updatesChannelId: guild.public_updates_channel_id,
  });

  const intro: MultiStepModalStep = {
    stepKey: 'intro',
    modalProps: {
      title: 'Enable Community',
      subtitle:
        'Community Servers are larger spaces built around shared interests. Enabling Community requires setting up safety settings, an Updates channel, and moderation settings.',
      graphic: { type: 'image', src: ARTWORK_URL },
      gradientColor: 'green',
    },
    nextButtonProps: { text: 'Get Started' },
  };

  const safety: MultiStepModalStep = {
    stepKey: 'safety',
    modalProps: {
      title: 'Keep your community safe',
      subtitle: 'To ensure user safety, Community Servers must have the following moderation settings enabled.',
    },
    body: <CommunitySafetyStep missing={missing} />,
    nextButtonProps: { text: 'Enable' },
  };

  const basics: MultiStepModalStep = {
    stepKey: 'basics',
    modalProps: {
      title: 'Set up the basics',
      subtitle: 'Tell us which channel has your server rules and which channel we should send announcements to!',
    },
    body: (
      <CommunityChannelsStep
        guild={guild}
        channels={channels}
        value={communityChannels}
        onChange={setCommunityChannels}
      />
    ),
  };

  const defaults: MultiStepModalStep = {
    stepKey: 'defaults',
    modalProps: { title: 'Update default settings' },
    body: <CommunityDefaultsStep missing={missing} everyonePermissions={everyoneRole.permissions} />,
    nextButtonProps: { text: 'Enable' },
  };

  const rules: MultiStepModalStep = {
    stepKey: 'rules',
    modalProps: { title: 'One last step' },
    body: (
      <Field
        label="Follow the rules"
        description={
          <>
            By setting your server as a Community Server, you agree that your server complies with our{' '}
            <Anchor href={helpArticle('360035969312')} target="_blank">
              Community Server Guidelines
            </Anchor>
            . Learn more about{' '}
            <Anchor href={helpArticle('14078261239831')} target="_blank">
              Community Servers
            </Anchor>
            .
          </>
        }
      >
        <Checkbox label="I agree and understand" checked={hasAgreed} onChange={setHasAgreed} />
      </Field>
    ),
    nextEnabled: hasAgreed,
    nextButtonProps: { text: 'Finish Setup' },
  };

  const steps = [
    intro,
    ...(missing.verification || missing.contentFilter ? [safety] : []),
    basics,
    ...(missing.notifications || missing.permissions ? [defaults] : []),
    rules,
  ];

  return (
    <MultiStepModal
      {...props}
      steps={steps}
      numberedSteps={steps.slice(1).map((step) => step.stepKey)}
      currentStepKey={stepKey}
      onStepChange={setStepKey}
      onComplete={() => enableCommunity(guild, everyoneRole, missing, communityChannels)}
    />
  );
};
