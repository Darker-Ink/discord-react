import { openModal } from 'discord-mana';
import { GuildOnboardingPromptType } from 'discord-api-types/v10';
import { sampleGuild, SampleScreen, type ModalSamples } from '@/features/modal-gallery';
import { useGuild } from '@/shared/hooks/useEntities';
import { ChannelsAndRolesScreen } from './components/ChannelsAndRolesScreen';
import { BROWSER_PAGE, CUSTOMIZE_PAGE } from './lib/pages';

const Page = ({ page }: { page: string }) => {
  const guild = useGuild(sampleGuild.id);

  return <SampleScreen>{guild && <ChannelsAndRolesScreen guild={guild} page={page} />}</SampleScreen>;
};

const createOption = (id: string, title: string, name: string) => ({
  id,
  title,
  description: null,
  emoji: { id: null, name, animated: false },
  channel_ids: [],
  role_ids: [],
});

export const samples: ModalSamples = {
  title: 'Channels & Roles',

  answers: [
    [
      'GET',
      /\/guilds\/\d+\/onboarding$/,
      () => ({
        guild_id: sampleGuild.id,
        enabled: true,
        mode: 0,
        default_channel_ids: [],
        responses: [],
        onboarding_prompts_seen: {},
        onboarding_responses_seen: {},

        prompts: [
          {
            id: '901',
            title: 'What do you play?',
            type: GuildOnboardingPromptType.MultipleChoice,
            single_select: false,
            required: false,
            in_onboarding: true,
            options: [createOption('911', 'Puzzles', '🧩'), createOption('912', 'Racing', '🏎️')],
          },
        ],
      }),
    ],
    ['PUT', /\/onboarding-responses$/, () => undefined],
    ['PATCH', /\/users\/@me\/guilds\/settings$/, () => ({})],
  ],

  modals: {
    'Channel browser': () => openModal(() => <Page page={BROWSER_PAGE} />),
    Customize: () => openModal(() => <Page page={CUSTOMIZE_PAGE} />),
  },
};
