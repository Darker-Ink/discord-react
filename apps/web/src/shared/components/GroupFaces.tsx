import clsx from 'clsx';
import {
  AvatarSizes,
  getAvatarSpecs,
  getDefaultAvatarURL,
  getStatusRect,
  LoadingDots,
  Mask,
  Status,
  StatusTypes,
  useStatusColor,
  type APIResolvedUser,
} from 'discord-mana';
import styles from './GroupFaces.module.css';

const { Masks } = Mask;

const SIZES = {
  16: {
    specs: getAvatarSpecs(AvatarSizes.SIZE_16),
    back: Masks.DIAGONAL_FACEPILE_BACK_16,
    both: Masks.DIAGONAL_FACEPILE_16,
    withStatus: Masks.DIAGONAL_FACEPILE_STATUS_16,
    withTyping: Masks.DIAGONAL_FACEPILE_TYPING_16,
  },

  20: {
    specs: getAvatarSpecs(AvatarSizes.SIZE_20),
    back: Masks.DIAGONAL_FACEPILE_BACK_20,
    both: Masks.DIAGONAL_FACEPILE_20,
    withStatus: Masks.DIAGONAL_FACEPILE_STATUS_20,
    withTyping: Masks.DIAGONAL_FACEPILE_TYPING_20,
  },

  24: {
    specs: getAvatarSpecs(AvatarSizes.SIZE_24),
    back: Masks.DIAGONAL_FACEPILE_BACK_24,
    both: Masks.DIAGONAL_FACEPILE_24,
    withStatus: Masks.DIAGONAL_FACEPILE_STATUS_24,
    withTyping: Masks.DIAGONAL_FACEPILE_TYPING_24,
  },

  32: {
    specs: getAvatarSpecs(AvatarSizes.SIZE_32),
    back: Masks.DIAGONAL_FACEPILE_BACK_32,
    both: Masks.DIAGONAL_FACEPILE_32,
    withStatus: Masks.DIAGONAL_FACEPILE_STATUS_32,
    withTyping: Masks.DIAGONAL_FACEPILE_TYPING_32,
  },

  80: {
    specs: getAvatarSpecs(AvatarSizes.SIZE_80),
    back: Masks.DIAGONAL_FACEPILE_BACK_80,
    both: Masks.DIAGONAL_FACEPILE_80,
    withStatus: Masks.DIAGONAL_FACEPILE_STATUS_80,
    withTyping: Masks.DIAGONAL_FACEPILE_TYPING_80,
  },
};

interface GroupFacesProps {
  back: APIResolvedUser;
  front: APIResolvedUser;
  size: keyof typeof SIZES;
  isOnline: boolean;
  isTyping: boolean;
}

/** Two people who overlap in the middle, with the status in the corner that's cut out for it. */
export const GroupFaces = ({ back, front, size, isOnline, isTyping }: GroupFacesProps) => {
  const { specs, ...masks } = SIZES[size];
  const personSize = size / 1.5;
  const { x, y, width, height } = getStatusRect(specs, StatusTypes.ONLINE, { isTyping });
  const color = useStatusColor(StatusTypes.ONLINE);
  const mask = isOnline ? masks.withStatus : masks.both;

  return (
    <div className={styles.container} style={{ width: size, height: size }} aria-hidden>
      <Mask mask={isTyping ? masks.withTyping : mask} width={size} height={size}>
        <Mask mask={masks.back} width={size} height={size}>
          <img src={getDefaultAvatarURL(back, personSize)} alt="" width={personSize} height={personSize} />
        </Mask>

        <img
          className={styles.front}
          src={getDefaultAvatarURL(front, personSize)}
          alt=""
          width={personSize}
          height={personSize}
        />
      </Mask>

      {isTyping && (
        <div
          className={clsx(styles.status, styles.typing)}
          style={{ left: x, top: y, width, height, borderRadius: height / 2, background: color }}
        >
          <LoadingDots dotRadius={height / 4} />
        </div>
      )}

      {isOnline && !isTyping && (
        <Status className={styles.status} style={{ left: x, top: y }} status={StatusTypes.ONLINE} size={height} />
      )}
    </div>
  );
};
