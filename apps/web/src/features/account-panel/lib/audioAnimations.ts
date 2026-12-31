import { loadHeadphonesAnimation, loadMicrophoneAnimation } from 'discord-mana';

/** The parts of the icons' animations, in frames. A part that turns something on starts where it's off. */
export const MICROPHONE = {
  load: loadMicrophoneAnimation,
  markers: {
    turnOff: { name: 'turnOff', start: 0, duration: 70 },
    turnOn: { name: 'turnOn', start: 100, duration: 70 },
    hoverOn: { name: 'hoverOn', start: 180, duration: 40 },
    hoverOff: { name: 'hoverOff', start: 240, duration: 40 },
  },
};

export const HEADPHONES = {
  load: loadHeadphonesAnimation,
  markers: {
    turnOff: { name: 'turnOff', start: 0, duration: 70 },
    turnOn: { name: 'turnOn', start: 110, duration: 70 },
    hoverOn: { name: 'hoverOn', start: 200, duration: 70 },
    hoverOff: { name: 'hoverOff', start: 300, duration: 70 },
  },
};
