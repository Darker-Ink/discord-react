import { RIVE_ANIMATION_URLS } from '@discord-mana/icons/artwork';
import { createRiveAnimation } from './createRiveAnimation';

export const BoostLevelThreeRive = createRiveAnimation('BoostLevelThreeRive', {
  src: RIVE_ANIMATION_URLS.BoostLevelThreeRive,
  defaultArtboard: 'Gem L3',
  artboardProperties: {
    'Gem L3': { reducedMotion: 'boolean' },
    Sparkle_Tiny: { reducedMotion: 'boolean' },
    Sparkle: { reducedMotion: 'boolean' },
  },
  artboardViewModelInstances: { 'Gem L3': ['Instance'], Sparkle_Tiny: ['Instance'], Sparkle: ['Instance'] },
  artboardStateMachines: { 'Gem L3': ['SM_Hover'], Sparkle_Tiny: ['SparkleSM'], Sparkle: ['SparkleSM'] },
});
