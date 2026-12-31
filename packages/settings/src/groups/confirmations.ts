import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** Turned off by "Don't ask again" in the modal itself. */
export const confirmations = defineSettings({
  id: 'confirmations',
  title: 'Confirmations',
  description: 'Ask before doing these.',
  settings: {
    switchVoiceChannel: toggle({ label: 'Leaving a voice channel to join another', default: true }),
    startCall: toggle({ label: 'Starting a call', default: true }),
    hideOwnCamera: toggle({ label: 'Hiding my own camera', default: true }),
    hideOwnStream: toggle({ label: 'Hiding my own stream', default: true }),
    markAllAsRead: toggle({ label: 'Marking everything as read', default: true }),
    markAsNotSpam: toggle({ label: 'Marking a message as not spam', default: true }),
  },
});
