import { HelpArticle } from '@discord/core';
import { useState } from 'react';
import { Checkbox, Field, MultiStepModal, type ModalRenderProps, type MultiStepModalStep } from 'discord-mana';
import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { COMMUNITY_ARTWORK } from '@/shared/lib/artwork';
import { helpArticle } from '@/shared/lib/helpArticle';
import {
  CREATE_CHANNEL,
  enableCommunity,
  getMissingSettings,
  type CommunityGuild,
} from '@/features/server-settings/lib/communitySetup';
import type { ChannelSummary } from '@/shared/lib/channels';
import { CommunityChannelsStep } from './CommunityChannelsStep';
import { CommunityDefaultsStep } from './CommunityDefaultsStep';
import { CommunitySafetyStep } from './CommunitySafetyStep';

interface EnableCommunityModalProps extends ModalRenderProps {
  guild: CommunityGuild;
  everyoneRole: Role;

  /** In the order they're listed. */
  channels: ChannelSummary[];
}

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
      title: intl.string(t.GUILD_SETTINGS_COMMUNITY_ENABLE_COMMUNITY),
      subtitle: intl.string(t.ENABLE_COMMUNITY_MODAL_INTRO_SUBTITLE),
      graphic: COMMUNITY_ARTWORK,
      gradientColor: 'green',
    },
    nextButtonProps: { text: intl.string(t.GET_STARTED) },
  };

  const safety: MultiStepModalStep = {
    stepKey: 'safety',
    modalProps: {
      title: intl.string(t.ENABLE_COMMUNITY_MODAL_STEP_1_HEADER),
      subtitle: intl.string(t.ENABLE_COMMUNITY_MODAL_STEP_1_BODY),
    },
    body: <CommunitySafetyStep missing={missing} />,
    nextButtonProps: { text: intl.string(t.ENABLE) },
  };

  const basics: MultiStepModalStep = {
    stepKey: 'basics',
    modalProps: {
      title: intl.string(t.ENABLE_COMMUNITY_MODAL_STEP_2_HEADER),
      subtitle: intl.string(t.ENABLE_COMMUNITY_MODAL_STEP_2_BODY),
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
    modalProps: { title: intl.string(t.ENABLE_COMMUNITY_MODAL_STEP_DEFAULT_SETTINGS_HEADER) },
    body: <CommunityDefaultsStep missing={missing} everyonePermissions={everyoneRole.permissions} />,
    nextButtonProps: { text: intl.string(t.ENABLE) },
  };

  const rules: MultiStepModalStep = {
    stepKey: 'rules',
    modalProps: { title: intl.string(t.ENABLE_COMMUNITY_MODAL_STEP_3_HEADER) },
    body: (
      <Field
        label={intl.string(t.PUBLIC_GUILD_POLICY_TITLE)}
        description={intl.format(t.COMMUNITY_GUIDELINES_AND_TYPES_OF_SPACES_POLICIES, {
          communityGuidelines: helpArticle(HelpArticle.CommunityGuidelines),
          typesOfGuilds: helpArticle(HelpArticle.ServerTypes),
        })}
      >
        <Checkbox label={intl.string(t.PUBLIC_GUILD_POLICY_ACCEPT)} checked={hasAgreed} onChange={setHasAgreed} />
      </Field>
    ),
    nextEnabled: hasAgreed,
    nextButtonProps: { text: intl.string(t.ENABLE_COMMUNITY_BUTTON_TEXT) },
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
