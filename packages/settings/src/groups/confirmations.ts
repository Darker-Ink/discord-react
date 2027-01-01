import { t } from '@discord-react/intl';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** Turned off by "Don't ask again" in the modal itself. */
export const confirmations = defineSettings({
  id: 'confirmations',
  title: t.CLIENT_SETTINGS_CONFIRMATIONS,
  description: t.CLIENT_SETTINGS_CONFIRMATIONS_DESCRIPTION,
  settings: {
    switchVoiceChannel: toggle({ label: t.CLIENT_SETTING_CONFIRM_SWITCH_VOICE, default: true }),
    startCall: toggle({ label: t.CLIENT_SETTING_CONFIRM_START_CALL, default: true }),
    hideOwnCamera: toggle({ label: t.CLIENT_SETTING_CONFIRM_HIDE_CAMERA, default: true }),
    hideOwnStream: toggle({ label: t.CLIENT_SETTING_CONFIRM_HIDE_STREAM, default: true }),
    markAllAsRead: toggle({ label: t.CLIENT_SETTING_CONFIRM_MARK_ALL_AS_READ, default: true }),
    openInBrowser: toggle({ label: t.CLIENT_SETTING_CONFIRM_OPEN_IN_BROWSER, default: true }),
    markAsNotSpam: toggle({ label: t.CLIENT_SETTING_CONFIRM_NOT_SPAM, default: true }),
    resolveReport: toggle({ label: t.CLIENT_SETTING_CONFIRM_RESOLVE_REPORT, default: true }),
  },
});
