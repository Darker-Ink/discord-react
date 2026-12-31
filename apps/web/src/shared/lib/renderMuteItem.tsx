import { isMuted, type Mutable } from '@discord-react/core';
import { MenuItem } from 'discord-mana';
import { formatMuteEnd } from './formatMuteEnd';

const MINUTE = 60;
const HOUR = 60 * MINUTE;

/** In seconds. Null is until it's turned back on. */
const DURATIONS = [
  { label: 'For 15 Minutes', duration: 15 * MINUTE },
  { label: 'For 1 Hour', duration: HOUR },
  { label: 'For 3 Hours', duration: 3 * HOUR },
  { label: 'For 8 Hours', duration: 8 * HOUR },
  { label: 'For 24 Hours', duration: 24 * HOUR },
  { label: 'Until I turn it back on', duration: null },
];

export interface MuteItemOptions {
  /** What gets muted, like "Server" or "Channel". */
  name: string;

  /** The current settings, if there are any. */
  settings: Mutable | undefined;

  onChange: (muted: boolean, duration?: number | null) => void;
}

/** The menu item to mute or unmute something. Menus read their children, so this can't be a component. */
export const renderMuteItem = ({ name, settings, onChange }: MuteItemOptions) => {
  if (isMuted(settings)) {
    return (
      <MenuItem
        key="unmute"
        id="unmute"
        label={`Unmute ${name}`}
        subtext={formatMuteEnd(settings)}
        action={() => onChange(false)}
      />
    );
  }

  return (
    <MenuItem key="mute" id="mute" label={`Mute ${name}`} action={() => onChange(true)}>
      {DURATIONS.map(({ label, duration }) => (
        <MenuItem key={label} id={`mute-${duration}`} label={label} action={() => onChange(true, duration)} />
      ))}
    </MenuItem>
  );
};
