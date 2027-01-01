import { SecondsIn, isMuted, type Mutable } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { formatMuteEnd } from './formatMuteEnd';

/** In seconds. Null is until it's turned back on. */
const DURATIONS = [
  { label: t.MUTE_DURATION_15_MINUTES, duration: 15 * SecondsIn.Minute },
  { label: t.MUTE_DURATION_1_HOUR, duration: SecondsIn.Hour },
  { label: t.MUTE_DURATION_3_HOURS, duration: 3 * SecondsIn.Hour },
  { label: t.MUTE_DURATION_8_HOURS, duration: 8 * SecondsIn.Hour },
  { label: t.MUTE_DURATION_24_HOURS, duration: 24 * SecondsIn.Hour },
  { label: t.MUTE_DURATION_ALWAYS, duration: null },
];

const LABELS = {
  server: { mute: t.MUTE_SERVER, unmute: t.UNMUTE_SERVER },
  category: { mute: t.MUTE_CATEGORY, unmute: t.UNMUTE_CATEGORY },
  channel: { mute: t.MUTE_CHANNEL_GENERIC, unmute: t.UNMUTE_CHANNEL_GENERIC },
  thread: { mute: t.MUTE_THREAD, unmute: t.UNMUTE_THREAD },
  post: { mute: t.MUTE_FORUM_POST, unmute: t.UNMUTE_FORUM_POST },
  conversation: { mute: t.MUTE_CONVERSATION, unmute: t.UNMUTE_CONVERSATION },
};

export interface MuteItemOptions {
  /** What gets muted. A DM goes by its name. */
  target: keyof typeof LABELS | { name: string };

  /** The current settings, if there are any. */
  settings: Mutable | undefined;

  onChange: (muted: boolean, duration?: number | null) => void;
}

const getLabel = (target: MuteItemOptions['target'], action: 'mute' | 'unmute') => {
  if (typeof target === 'string') {
    return intl.string(LABELS[target][action]);
  }

  return intl.format(action === 'mute' ? t.MUTE_DM : t.UNMUTE_DM, { name: target.name });
};

/** The menu item to mute or unmute something. Menus read their children, so this can't be a component. */
export const renderMuteItem = ({ target, settings, onChange }: MuteItemOptions) => {
  if (isMuted(settings)) {
    return (
      <MenuItem
        key="unmute"
        id="unmute"
        label={getLabel(target, 'unmute')}
        subtext={formatMuteEnd(settings)}
        action={() => onChange(false)}
      />
    );
  }

  return (
    <MenuItem key="mute" id="mute" label={getLabel(target, 'mute')} action={() => onChange(true)}>
      {DURATIONS.map(({ label, duration }) => (
        <MenuItem
          key={duration}
          id={`mute-${duration}`}
          label={intl.string(label)}
          action={() => onChange(true, duration)}
        />
      ))}
    </MenuItem>
  );
};
