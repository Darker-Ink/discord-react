import { RIVE_ANIMATION_URLS } from '@discord-mana/icons/artwork';
import { createRiveAnimation } from './createRiveAnimation';

export const BoostLevelTwoRive = createRiveAnimation('BoostLevelTwoRive', {
  src: RIVE_ANIMATION_URLS.BoostLevelTwoRive,
  defaultArtboard: 'Gem L2',
  artboardProperties: {
    'Gem L2': { reducedMotion: 'boolean' },
    Sparkle_Tiny: { reducedMotion: 'boolean' },
    Sparkle: { reducedMotion: 'boolean' },
  },
  artboardViewModelInstances: { 'Gem L2': ['Instance'], Sparkle_Tiny: ['Instance'], Sparkle: ['Instance'] },
  artboardStateMachines: { 'Gem L2': ['SM_Hover'], Sparkle_Tiny: ['SparkleSM'], Sparkle: ['SparkleSM'] },
});
