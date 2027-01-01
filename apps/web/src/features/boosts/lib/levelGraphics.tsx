import { LEVEL_SKUS } from '@discord/core';
import {
  BoostLevelOneRive,
  BoostLevelThreeRive,
  BoostLevelTwoRive,
  type GraphicProps,
  type RiveGraphic,
} from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './levelGraphics.module.css';

/** The crystals move when the mouse is over them. */
const withHover = (Animation: ComponentType<{ withReducedMotion?: 'halt' }>): RiveGraphic['rive'] => {
  const Hoverable = (props: Record<string, unknown>) => (
    <div className={styles.target}>
      <Animation {...props} withReducedMotion="halt" />
    </div>
  );

  return Hoverable;
};

const ANIMATIONS = [withHover(BoostLevelOneRive), withHover(BoostLevelTwoRive), withHover(BoostLevelThreeRive)];

/** The crystals of a level. */
export const getLevelGraphic = (skuId: string): GraphicProps => ({
  type: 'rive',
  rive: ANIMATIONS[Math.max(LEVEL_SKUS.indexOf(skuId), 0)],
  aspectRatio: '16/9',
});
