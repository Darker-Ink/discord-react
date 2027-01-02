import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** Asked when the last speaker disconnects. */
export const endStageOnLeave = defineConfirm(({ channelId, onLeave }: { channelId: string; onLeave: () => void }) => ({
  title: intl.string(t.EXPLICIT_END_STAGE_TITLE),
  subtitle: intl.string(t.EXPLICIT_END_STAGE_SUBTITLE),
  confirmText: intl.string(t.EXPLICIT_END_STAGE_CONFIRM),
  cancelText: intl.string(t.EXPLICIT_END_STAGE_CANCEL),
  onCancel: onLeave,

  onConfirm: async () => {
    await client.stages.end(channelId);
    onLeave();
  },
}));

/** Asked when a moderator ends it from the list of channels. */
export const endStage = defineConfirm(({ channelId }: { channelId: string }) => ({
  title: intl.string(t.END_STAGE_TITLE),
  subtitle: intl.string(t.EXPLICIT_END_STAGE_SUBTITLE),
  confirmText: intl.string(t.END_STAGE),
  onConfirm: () => client.stages.end(channelId),
}));

/** Asked when a moderator ends it from inside, which also disconnects them. */
export const endStageForEveryone = defineConfirm(({ channelId }: { channelId: string }) => ({
  title: intl.string(t.END_EVENT_STAGE_CONFIRMATION_TITLE),
  subtitle: intl.string(t.END_EVENT_STAGE_CONFIRMATION_SUBTITLE),
  confirmText: intl.string(t.END_STAGE),

  onConfirm: async () => {
    await client.stages.end(channelId);
    client.voice.leave();
  },
}));

/** Discord shows its boost artwork here, which only makes sense next to an offer to boost. */
export const stageFull = defineAlert(() => ({
  title: intl.string(t.STAGE_FULL_TITLE),
  subtitle: intl.string(t.STAGE_FULL_MAX_BODY),
  buttonText: intl.string(t.GOT_IT),
}));

/** Shown to people who join a voice channel from a console with push to talk on. */
export const consolePushToTalk = defineAlert(({ console: name }: { console: 'Xbox' | 'PlayStation' }) => ({
  title: intl.string(name === 'Xbox' ? t.PTT_NOT_SUPPORTED_XBOX : t.PTT_NOT_SUPPORTED_PLAYSTATION),
  subtitle: intl.string(t.PTT_NOT_SUPPORTED_ALERT_BODY),
  buttonText: intl.string(t.OKAY),
}));
