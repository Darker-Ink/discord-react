import { sampleChannels, sampleGuild, sampleRoles, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { stageModals } from './modals';

const { stage } = sampleChannels;
const otherStage = { ...stage, id: '407', name: 'Open Mic' };

export const samples: ModalSamples = {
  title: 'Stages',
  modals: {
    'Start stage': () => stageModals.topic.open({ channels: [stage], channelId: stage.id, canNotify: true }),
    'Start stage, choose channel': () => stageModals.topic.open({ channels: [stage, otherStage], channelId: stage.id }),

    'Edit stage': () =>
      stageModals.topic.open({ channels: [stage], channelId: stage.id, topic: 'Ask the team anything' }),

    'End stage when leaving': () => stageModals.endStageOnLeave.open({ channelId: stage.id, onLeave: () => {} }),
    'End stage without speakers': () => stageModals.endStageWithoutSpeakers.open({ channelId: stage.id }),
    'End stage for everyone': () => stageModals.endStageForEveryone.open({ channelId: stage.id }),
    'Invited to speak': () => stageModals.speakInvite.open({ channel: stage }),
    'Welcome to stages': () => stageModals.welcome.open(),

    'Stage moderators': () =>
      stageModals.moderators.open({
        guild: sampleGuild,
        channel: stage,
        roles: sampleRoles,
        members: Object.values(sampleUsers),
      }),

    'Stage is full': () => stageModals.stageFull.open(),
    'Push to talk on Xbox': () => stageModals.consolePushToTalk.open({ console: 'Xbox' }),
  },
};
