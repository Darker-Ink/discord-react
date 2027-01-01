import type { GraphicProps } from 'discord-mana';
import personInfo from '@/features/age-checks/assets/person-info.svg';
import { SAFETY_ARTWORK } from '@/shared/lib/artwork';

export const AGE_GATE_GRAPHIC = SAFETY_ARTWORK;

export const AGE_CHECK_GRAPHIC: GraphicProps = { type: 'image', src: personInfo, aspectRatio: '21/9' };
