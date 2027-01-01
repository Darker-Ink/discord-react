import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { getProfileFrameStyle, ProfileFrame, type APIProfileFrame, type APIProfileFrameLayer } from 'discord-mana';
import profileSample from '@/features/wishlist/assets/profile-sample-small.png';
import styles from './FramePreview.module.css';

const isBehind = ({ order, responsive }: APIProfileFrameLayer) => order === 'back' && !responsive;
const isInFront = ({ order, responsive }: APIProfileFrameLayer) => order === 'front' && !responsive;

/** A frame around a made-up profile. The layers behind it only show outside of the profile, which is see-through. */
export const FramePreview = ({ frame }: { frame: APIProfileFrame }) => {
  const { profileFrameStyle, profileFrameClassName } = getProfileFrameStyle(frame);

  return (
    <div className={styles.space}>
      <div
        className={clsx(styles.frame, profileFrameClassName)}
        style={profileFrameStyle}
        role="img"
        aria-label={intl.formatToPlainString(t.COLLECTIBLES_PROFILE_FRAME_PREVIEW_A11Y, { a11y_text: frame.label })}
      >
        <div className={styles.behind}>
          <div className={styles.profile}>
            <ProfileFrame frame={frame} filterLayer={isBehind} isPreview />
          </div>
        </div>

        <div className={styles.profile}>
          <img className={styles.sample} src={profileSample} alt="" draggable={false} />
          <ProfileFrame frame={frame} filterLayer={isInFront} isPreview />
        </div>
      </div>
    </div>
  );
};
