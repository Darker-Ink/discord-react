import { streamerMode, type Keybind } from '@discord/settings';
import { t, type PlainMessage } from '@discord/i18n';
import { toggleQuickSwitcher } from '@/features/account';
import { toggleCallChat } from '@/features/call';
import { toggleGameStream } from '@/features/screen-share';
import { client } from '@/shared/lib/client';

/** A new keybind has nothing to do yet. */
export const UNASSIGNED = 'unassigned';

const IS_WINDOWS = window.desktop?.platform === 'win32';

export interface KeybindAction {
  id: string;
  label: PlainMessage;
  description?: PlainMessage;

  /** Does nothing while another app is in front. */
  isForFront?: boolean;

  /** What the client can't do yet has none. */
  onPress?: (keybind: Keybind) => void;
}

const toggleCamera = () => {
  const { channelId, selfVideo } = client.stores.ownVoice.getState();

  if (channelId) {
    client.voice.setSelfVideo(!selfVideo);
  }
};

const toggleVoiceMode = () => {
  const { inputMode } = client.stores.voiceSettings.getState().settings;

  client.voice.setSettings({ inputMode: inputMode === 'push-to-talk' ? 'voice-activity' : 'push-to-talk' });
};

const switchVoiceChannel = ({ channelId = '' }: Keybind) => {
  const channel = client.stores.channels.getState().channels[channelId];

  if (channel) {
    client.voice.join(channel.guild_id ?? null, channel.id);
  }
};

/** Everything that can have a keybind, in the order of the list. */
export const KEYBIND_ACTIONS: KeybindAction[] = [
  { id: UNASSIGNED, label: t.KEYBIND_UNASSIGNED, description: t.KEYBIND_DESCRIPTION_UNASSIGNED },
  { id: 'push-to-talk', label: t.KEYBIND_PUSH_TO_TALK, description: t.KEYBIND_DESCRIPTION_PUSH_TO_TALK },

  {
    id: 'push-to-talk-priority',
    label: t.KEYBIND_PUSH_TO_TALK_PRIORITY,
    description: t.KEYBIND_DESCRIPTION_PUSH_TO_TALK_PRIORITY,
  },

  { id: 'push-to-mute', label: t.KEYBIND_PUSH_TO_MUTE, description: t.KEYBIND_DESCRIPTION_PUSH_TO_MUTE },
  { id: 'vad-priority', label: t.KEYBIND_VAD_PRIORITY, description: t.KEYBIND_DESCRIPTION_VAD_PRIORITY },

  {
    id: 'toggle-mute',
    label: t.KEYBIND_TOGGLE_MUTE,
    description: t.KEYBIND_DESCRIPTION_TOGGLE_MUTE,
    onPress: () => client.voice.toggleSelfMute(),
  },

  {
    id: 'toggle-deafen',
    label: t.KEYBIND_TOGGLE_DEAFEN,
    description: t.KEYBIND_DESCRIPTION_TOGGLE_DEAFEN,
    onPress: () => client.voice.toggleSelfDeaf(),
  },

  {
    id: 'toggle-voice-mode',
    label: t.KEYBIND_TOGGLE_VOICE_MODE,
    description: t.KEYBIND_DESCRIPTION_TOGGLE_VOICE_MODE,
    onPress: toggleVoiceMode,
  },

  {
    id: 'toggle-streamer-mode',
    label: t.KEYBIND_TOGGLE_STREAM_MODE,
    description: t.KEYBIND_DESCRIPTION_TOGGLE_STREAMER_MODE,
    onPress: () => streamerMode.set('isOn', !streamerMode.get('isOn')),
  },

  {
    id: 'toggle-voice-channel-chat',
    label: t.KEYBIND_TOGGLE_VOICE_CHANNEL_CHAT,
    description: t.KEYBIND_DESCRIPTION_TOGGLE_VOICE_CHANNEL_CHAT,
    onPress: () => void toggleCallChat(client.stores.ownVoice.getState().channelId ?? ''),
  },

  {
    id: 'toggle-camera',
    label: t.KEYBIND_TOGGLE_CAMERA,
    description: t.KEYBIND_DESCRIPTION_TOGGLE_CAMERA,
    onPress: toggleCamera,
  },

  ...(IS_WINDOWS
    ? [
        {
          id: 'toggle-go-live-streaming',
          label: t.KEYBIND_TOGGLE_GO_LIVE_STREAMING,
          description: t.KEYBIND_DESCRIPTION_TOGGLE_GO_LIVE_STREAMING,
          onPress: () => void toggleGameStream(),
        },
      ]
    : []),

  {
    id: 'navigate-back',
    label: t.KEYBIND_NAVIGATE_BACK,
    description: t.KEYBIND_DESCRIPTION_NAVIGATE_BACK,
    isForFront: true,
    onPress: () => history.back(),
  },

  {
    id: 'navigate-forward',
    label: t.KEYBIND_NAVIGATE_FORWARD,
    description: t.KEYBIND_DESCRIPTION_NAVIGATE_FORWARD,
    isForFront: true,
    onPress: () => history.forward(),
  },

  { id: 'toggle-quickswitcher', label: t.KEYBIND_TOGGLE_QUICKSWITCHER, isForFront: true, onPress: toggleQuickSwitcher },

  {
    id: 'switch-to-voice-channel',
    label: t.USER_SETTINGS_KEYBINDS_SWITCH_TO_VOICE_CHANNEL_LABEL,
    onPress: switchVoiceChannel,
  },

  {
    id: 'disconnect-from-voice-channel',
    label: t.USER_SETTINGS_KEYBINDS_VOICE_CHANNEL_DISCONNECT_LABEL,
    onPress: () => client.voice.leave(),
  },
];

/** If it works while another app is in front too. */
export const isGlobal = (keybind: Keybind) => !KEYBIND_ACTIONS.find(({ id }) => id === keybind.action)?.isForFront;

export const runKeybind = (keybind: Keybind) =>
  KEYBIND_ACTIONS.find(({ id }) => id === keybind.action)?.onPress?.(keybind);
