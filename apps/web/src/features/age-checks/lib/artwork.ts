import type { GraphicProps } from 'discord-mana';
import { getArtworkURL } from '@/shared/lib/cdn';

export const AGE_GATE_GRAPHIC: GraphicProps = {
  type: 'image',
  src: getArtworkURL('9d1441338ce9090a7c1e9fab8fe34e58daa2ab7df4ac84fa280c308869d8f27b'),
};

export const AGE_CHECK_GRAPHIC: GraphicProps = {
  type: 'image',
  src: getArtworkURL('78be134dd5dcecb7d0b26e1aead0c61f79a95c93893a4acc82c9828c87d2165a'),
  aspectRatio: '21/9',
};
