import type { VoiceState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  HeadphonesDenyIcon,
  HeadphonesSlashIcon,
  MicrophoneDenyIcon,
  MicrophoneSlashIcon,
  type MenuIconComponent,
} from 'discord-mana';

interface SoundStatus {
  label: string;
  Icon: MenuIconComponent;

  /** A moderator did it, so it's red. */
  isByServer?: boolean;
}

/** Why someone can't be heard, for where there's only space for one icon. The strongest reason wins. */
export const getSoundStatus = (state: VoiceState, isMutedByUser: boolean): SoundStatus | null => {
  if (state.deaf) {
    return { label: intl.string(t.SERVER_DEAFENED), Icon: HeadphonesDenyIcon, isByServer: true };
  }

  if (state.self_deaf) {
    return { label: intl.string(t.VOICE_CHANNEL_DEAFENED), Icon: HeadphonesSlashIcon };
  }

  if (state.mute) {
    return { label: intl.string(t.SERVER_MUTED), Icon: MicrophoneDenyIcon, isByServer: true };
  }

  if (isMutedByUser) {
    return { label: intl.string(t.VOICE_CHANNEL_LOCAL_MUTED), Icon: MicrophoneDenyIcon };
  }

  return state.self_mute ? { label: intl.string(t.VOICE_CHANNEL_MUTED), Icon: MicrophoneSlashIcon } : null;
};
