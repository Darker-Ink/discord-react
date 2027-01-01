import { ProfileEffects, type ProfileEffectConfig } from 'discord-mana';
import { getArtworkURL } from '@/shared/lib/cdn';
import styles from './EffectPreview.module.css';

const SAMPLE_PROFILE = '3e995a411944311d4d318143819ce2d6623bb74c0fc162d6726e0377c3c31a4f';

interface EffectPreviewProps {
  effect: ProfileEffectConfig;
  isHighlighted: boolean;
}

/** A profile effect over a made-up profile. It plays while it's highlighted. */
export const EffectPreview = ({ effect, isHighlighted }: EffectPreviewProps) => (
  <div className={styles.profile}>
    <img className={styles.sample} src={getArtworkURL(SAMPLE_PROFILE, 'png')} alt="" draggable={false} />

    <ProfileEffects
      profileEffect={effect}
      isHovering={isHighlighted}
      autoPlay={false}
      useThumbnail
      resetOnHover
      restartMethod="fromStart"
      useOpacityOnHover={false}
      delayIntro={false}
      shopPreview
    />
  </div>
);
