import type { VoiceState } from '@discord/core';
import {
  HeadphonesDenyIcon,
  HeadphonesSlashIcon,
  MicrophoneDenyIcon,
  MicrophoneSlashIcon,
  SoundboardDenyIcon,
} from 'discord-mana';

interface LocalSound {
  isMuted: boolean;
  isSoundboardMuted: boolean;
}

/** One for each reason why someone isn't heard, or doesn't hear others. */
export const SOUND_ICONS = {
  serverDeafened: HeadphonesDenyIcon,
  serverMuted: MicrophoneDenyIcon,
  deafened: HeadphonesSlashIcon,
  mutedByUser: MicrophoneDenyIcon,
  muted: MicrophoneSlashIcon,
  soundboardMuted: SoundboardDenyIcon,
};

/** Only the most important reason. Null for someone who's heard. */
export const getSoundProblem = (state: VoiceState, local: LocalSound): keyof typeof SOUND_ICONS | null => {
  if (state.deaf) {
    return 'serverDeafened';
  }

  if (state.mute) {
    return 'serverMuted';
  }

  if (state.self_deaf) {
    return 'deafened';
  }

  if (local.isMuted) {
    return 'mutedByUser';
  }

  if (state.self_mute) {
    return 'muted';
  }

  return local.isSoundboardMuted ? 'soundboardMuted' : null;
};
