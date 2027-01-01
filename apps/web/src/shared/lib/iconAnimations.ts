import {
  loadCameraAnimation,
  loadDisconnectAnimation,
  loadHeadphonesAnimation,
  loadMicrophoneAnimation,
  loadScreenShareAnimation,
  loadSettingsAnimation,
  loadSoundboardAnimation,
} from 'discord-mana';

interface Marker {
  name: string;

  /** In frames. */
  start: number;

  duration: number;
}

const marker = (name: string, start: number, duration: number): Marker => ({ name, start, duration });

/** The icon of a button that turns something on and off. A part that turns something on starts where it's off. */
export interface ToggleAnimation {
  load: () => Promise<object>;
  markers: Record<'turnOff' | 'turnOn' | 'hoverOn' | 'hoverOff', Marker>;
}

/** An icon that only moves under the mouse. */
export interface HoverAnimation {
  load: () => Promise<object>;
  markers: Record<'hover', Marker>;
}

export const MICROPHONE: ToggleAnimation = {
  load: loadMicrophoneAnimation,
  markers: {
    turnOff: marker('turnOff', 0, 70),
    turnOn: marker('turnOn', 100, 70),
    hoverOn: marker('hoverOn', 180, 40),
    hoverOff: marker('hoverOff', 240, 40),
  },
};

export const HEADPHONES: ToggleAnimation = {
  load: loadHeadphonesAnimation,
  markers: {
    turnOff: marker('turnOff', 0, 70),
    turnOn: marker('turnOn', 110, 70),
    hoverOn: marker('hoverOn', 200, 70),
    hoverOff: marker('hoverOff', 300, 70),
  },
};

export const CAMERA: ToggleAnimation = {
  load: loadCameraAnimation,
  markers: {
    turnOff: marker('turnOff', 0, 70),
    turnOn: marker('turnOn', 100, 70),
    hoverOn: marker('hoverOn', 180, 70),
    hoverOff: marker('hoverOff', 280, 70),
  },
};

export const SCREEN_SHARE: ToggleAnimation = {
  load: loadScreenShareAnimation,
  markers: {
    turnOn: marker('turnOn', 0, 70),
    turnOff: marker('turnOff', 90, 70),
    hoverOn: marker('hoverOn', 180, 40),
    hoverOff: marker('hoverOff', 240, 40),
  },
};

export const SETTINGS: HoverAnimation = { load: loadSettingsAnimation, markers: { hover: marker('hover', 0, 66) } };

export const DISCONNECT: HoverAnimation = { load: loadDisconnectAnimation, markers: { hover: marker('hover', 0, 90) } };

export const SOUNDBOARD: HoverAnimation = { load: loadSoundboardAnimation, markers: { hover: marker('hover', 0, 66) } };
