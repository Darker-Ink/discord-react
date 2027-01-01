import { ProfileEffects, type ProfileEffectConfig } from 'discord-mana';
import profileSample from '@/features/wishlist/assets/profile-sample.png';
import styles from './EffectPreview.module.css';

interface EffectPreviewProps {
  effect: ProfileEffectConfig;
  isHighlighted: boolean;
}

/** A profile effect over a made-up profile. It plays while it's highlighted. */
export const EffectPreview = ({ effect, isHighlighted }: EffectPreviewProps) => (
  <div className={styles.profile}>
    <img className={styles.sample} src={profileSample} alt="" draggable={false} />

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
