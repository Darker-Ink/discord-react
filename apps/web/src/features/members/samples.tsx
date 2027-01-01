import { openModal } from 'discord-mana';
import { sampleGuild, SampleScreen, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { MembersScreen } from './components/MembersScreen';
import { memberModals } from './modals';

const people = Object.values(sampleUsers);

export const samples: ModalSamples = {
  title: 'Members',

  answers: [
    [
      'POST',
      /\/members-search$/,
      () => ({
        guild_id: sampleGuild.id,

        members: people.map((user, index) => ({
          member: { user, roles: [], joined_at: `2026-12-${20 - index}T12:00:00.000Z`, flags: 0 },
          join_source_type: index % 7,
          source_invite_code: 'wumpus',
          inviter_id: people[0].id,
        })),

        page_result_count: people.length,
        total_result_count: people.length,
      }),
    ],
    ['GET', /\/guilds\/\d+\/invites$/, () => []],
  ],

  modals: {
    'Members page': () =>
      openModal(() => (
        <SampleScreen>
          <MembersScreen guildId={sampleGuild.id} />
        </SampleScreen>
      )),

    'Show new members': () => memberModals.showNew.open({ onConfirm: () => undefined }),
  },
};
