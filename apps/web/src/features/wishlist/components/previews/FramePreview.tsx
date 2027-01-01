import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { getProfileFrameStyle, ProfileFrame, type APIProfileFrame, type APIProfileFrameLayer } from 'discord-mana';
import profileSample from '@/features/wishlist/assets/profile-sample-small.png';
import styles from './FramePreview.module.css';

const isBehind = ({ order, responsive }: APIProfileFrameLayer) => order === 'back' && !responsive;
const isInFront = ({ order, responsive }: APIProfileFrameLayer) => order === 'front' && !responsive;

const isNotResponsive = ({ responsive }: APIProfileFrameLayer) => !responsive;

interface FramePreviewProps {
  frame: APIProfileFrame;

  /** Without space around it, and the made-up profile isn't see-through. */
  isSmall?: boolean;
}

/** A frame around a made-up profile. The layers behind it only show outside of the profile, which is see-through. */
export const FramePreview = ({ frame, isSmall = false }: FramePreviewProps) => {
  const { profileFrameStyle, profileFrameClassName } = getProfileFrameStyle(frame);

  return (
    <div className={clsx(styles.space, isSmall && styles.small)}>
      <div
        className={clsx(styles.frame, profileFrameClassName)}
        style={profileFrameStyle}
        role="img"
        aria-label={intl.formatToPlainString(t.COLLECTIBLES_PROFILE_FRAME_PREVIEW_A11Y, { a11y_text: frame.label })}
      >
        {!isSmall && (
          <div className={styles.behind}>
            <div className={styles.profile}>
              <ProfileFrame frame={frame} filterLayer={isBehind} isPreview />
            </div>
          </div>
        )}

        <div className={styles.profile}>
          <img className={styles.sample} src={profileSample} alt="" draggable={false} />
          <ProfileFrame frame={frame} filterLayer={isSmall ? isNotResponsive : isInFront} isPreview />
        </div>
      </div>
    </div>
  );
};
