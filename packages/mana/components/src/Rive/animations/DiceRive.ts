import { RIVE_ANIMATION_URLS } from '@discord-mana/icons/artwork';
import { createRiveAnimation } from './createRiveAnimation';

/** A die that rolls on hover, for random picks. */
export const DiceRive = createRiveAnimation('DiceRive', {
  src: RIVE_ANIMATION_URLS.DiceRive,
  defaultArtboard: 'Icon Dice',
  artboardProperties: { 'Icon Dice': { fill: 'color', muted: 'boolean' } },
  artboardViewModelInstances: { 'Icon Dice': [''] },
  artboardStateMachines: { 'Icon Dice': ['State Machine 1'] },
});
