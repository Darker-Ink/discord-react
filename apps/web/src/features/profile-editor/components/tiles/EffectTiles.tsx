import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  getProfileFrameStyle,
  isThemeDark,
  ProfileEffects,
  ProfileFrame,
  useThemeContext,
  type APIProfileFrame,
  type APIProfileFrameLayer,
  type ProfileEffectConfig,
} from 'discord-mana';
import darkSkeleton from '@/features/profile-editor/assets/profile-skeleton-dark.png';
import lightSkeleton from '@/features/profile-editor/assets/profile-skeleton-light.png';
import { StyleGroup } from '@/features/profile-editor/components/panel/StyleGroup';
import { getClearAction } from '@/features/profile-editor/lib/clearField';
import { describeItem } from '@/features/profile-editor/lib/describeValue';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { openEffects, openFrames } from '@/features/profile-form/lib/pickers';
import { useCollectibleProduct } from '@/shared/hooks/useProfileCollectibles';
import { EditTile } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './EffectTiles.module.css';

const useSkeleton = () => (isThemeDark(useThemeContext().theme) ? darkSkeleton : lightSkeleton);

/** What stretches with the profile doesn't fit around a small one. */
const isNotResponsive = ({ responsive }: APIProfileFrameLayer) => !responsive;

const EffectTile = ({ form, isDisabled }: TileProps) => {
  const skeleton = useSkeleton();
  const { shown, isInherited, isChanged } = getFieldState(form, 'effect');
  const product = useCollectibleProduct(shown?.sku_id);
  const effect = product?.items[0] as ProfileEffectConfig | undefined;

  return (
    <EditTile
      isDisabled={isDisabled}
      isEmpty={shown === null}
      label={intl.string(t.USER_SETTINGS_PROFILE_EFFECT)}
      actionLabel={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_PROFILE_EFFECT)}
      onClick={() => openEffects(form.guildId)}
      {...describeItem({
        isSet: shown !== null,
        isInherited,
        isChanged,
        name: product?.name,
        pendingLabel: intl.string(t.USER_PROFILE_EDITING_PENDING_PROFILE_EFFECT_A11Y),
        currentLabel: intl.string(t.USER_PROFILE_EDITING_CURRENT_PROFILE_EFFECT_A11Y),
      })}
      clear={getClearAction(form, 'effect', {
        remove: intl.string(t.USER_SETTINGS_COLLECTIBLES_REMOVE_PROFILE_EFFECT_SHORT),
        reset: intl.string(t.USER_SETTINGS_RESET_PROFILE_EFFECT),
      })}
    >
      {(isHighlighted) => (
        <div className={styles.tall}>
          <img src={skeleton} alt="" className={styles.skeleton} />

          {effect && (
            <ProfileEffects
              profileEffect={effect}
              isHovering={isHighlighted}
              autoPlay={false}
              useThumbnail
              resetOnHover
              restartMethod="fromStart"
              useOpacityOnHover={false}
            />
          )}
        </div>
      )}
    </EditTile>
  );
};

const FrameTile = ({ form, isDisabled }: TileProps) => {
  const skeleton = useSkeleton();
  const { shown, isInherited, isChanged } = getFieldState(form, 'frame');
  const product = useCollectibleProduct(shown?.sku_id);
  const frame = product?.items[0] as APIProfileFrame | undefined;
  const { profileFrameStyle, profileFrameClassName } = getProfileFrameStyle(frame);

  return (
    <EditTile
      isDisabled={isDisabled}
      isEmpty={shown === null}
      label={intl.string(t.USER_SETTINGS_PROFILE_FRAME)}
      actionLabel={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_PROFILE_FRAME)}
      onClick={() => openFrames(form.guildId)}
      {...describeItem({
        isSet: shown !== null,
        isInherited,
        isChanged,
        name: product?.name,
        pendingLabel: intl.string(t.USER_PROFILE_EDITING_PENDING_PROFILE_FRAME_A11Y),
        currentLabel: intl.string(t.USER_PROFILE_EDITING_CURRENT_PROFILE_FRAME_A11Y),
      })}
      clear={getClearAction(form, 'frame', {
        remove: intl.string(t.USER_SETTINGS_COLLECTIBLES_REMOVE_PROFILE_FRAME_SHORT),
        reset: intl.string(t.USER_PROFILE_EDITING_RESET_PROFILE_FRAME_A11Y),
      })}
    >
      {() => (
        <>
          {frame && (
            <div className={clsx(styles.frame, profileFrameClassName)} style={profileFrameStyle}>
              <ProfileFrame frame={frame} filterLayer={isNotResponsive} isPreview />
            </div>
          )}

          <div className={clsx(styles.small, !frame && styles.empty)}>
            <img src={skeleton} alt="" className={styles.skeleton} draggable={false} />
          </div>
        </>
      )}
    </EditTile>
  );
};

/** What plays over the profile, and what's around it. */
export const EffectTiles = ({ form, isDisabled }: TileProps) => (
  <StyleGroup title={intl.string(t.USER_PROFILE_EDITING_PANEL_PROFILE_EFFECT_AND_FRAMES_TITLE)} isDisabled={isDisabled}>
    <EffectTile form={form} isDisabled={isDisabled} />
    <FrameTile form={form} isDisabled={isDisabled} />
  </StyleGroup>
);
