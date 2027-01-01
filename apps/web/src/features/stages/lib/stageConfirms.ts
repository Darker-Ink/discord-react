import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

const NO_SPEAKERS = 'A Stage with no speakers will automatically end after a few minutes.';

/** Asked when the last speaker disconnects. */
export const endStageOnLeave = defineConfirm(({ channelId, onLeave }: { channelId: string; onLeave: () => void }) => ({
  title: 'Do you want to also end the Stage?',
  subtitle: NO_SPEAKERS,
  confirmText: 'Disconnect and End',
  cancelText: 'No, just disconnect quietly',
  onCancel: onLeave,

  onConfirm: async () => {
    await client.stages.end(channelId);
    onLeave();
  },
}));

/** Asked when the last speaker moves to the audience. */
export const endStageWithoutSpeakers = defineConfirm(({ channelId }: { channelId: string }) => ({
  title: 'Do you want to end the Stage?',
  subtitle: NO_SPEAKERS,
  confirmText: 'End Stage',
  onConfirm: () => client.stages.end(channelId),
}));

export const endStageForEveryone = defineConfirm(({ channelId }: { channelId: string }) => ({
  title: 'Are you sure you want to end the Stage for everyone?',
  subtitle: 'The Stage will end immediately.',
  confirmText: 'End Stage',
  onConfirm: () => client.stages.end(channelId),
}));

/** Discord shows its boost artwork here, which only makes sense next to an offer to boost. */
export const stageFull = defineAlert(() => ({
  title: 'Sorry, this Stage is full.',
  subtitle: 'This Stage is at maximum capacity.',
  buttonText: 'Got It',
}));

/** Shown to people who join a voice channel from a console with push to talk on. */
export const consolePushToTalk = defineAlert(({ console: name }: { console: 'Xbox' | 'PlayStation' }) => ({
  title: `Push to Talk isn’t supported on ${name}`,
  subtitle: 'Once you join this Voice Channel, your Input Mode will switch to Voice Activity.',
  buttonText: 'Okay',
}));
