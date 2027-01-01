import type { Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { StickerFormatType } from 'discord-api-types/v10';
import clsx from 'clsx';
import { getStickerURL, LottieAnimation, StickerSadIcon, Text } from 'discord-mana';
import { useState } from 'react';
import { usePlaysStickers } from '@/shared/hooks/usePlaysStickers';
import { getStickerAnimationURL } from '@/shared/lib/cdn';
import styles from './StickerImage.module.css';

/** Smaller ones have no space for the text of an error, in pixels. */
const MIN_TEXT_SIZE = 33;

const animations = new Map<string, Promise<unknown>>();

const fetchAnimation = async (stickerId: string): Promise<unknown> => {
  const response = await fetch(getStickerAnimationURL(stickerId));

  if (!response.ok) {
    throw new Error(`Sticker ${stickerId} has no animation`);
  }

  return response.json();
};

/** The player changes what it gets, so each one has its own copy. */
const loadAnimation = async (stickerId: string) => {
  const loading = animations.get(stickerId) ?? fetchAnimation(stickerId);

  animations.set(stickerId, loading);

  try {
    return structuredClone(await loading);
  } catch (error) {
    animations.delete(stickerId);

    throw error;
  }
};

export interface StickerImageProps {
  sticker: Pick<Sticker, 'id' | 'name' | 'format_type'> & { description?: string | null };

  /** In pixels. */
  size: number;

  /** The user's mouse is on it. By the setting, some only move then. */
  isHovered?: boolean;

  /** Never moves. */
  isStill?: boolean;

  /** With Discord's shape around it. */
  isMasked?: boolean;

  className?: string;
}

export const StickerImage = ({
  sticker,
  size,
  isHovered = false,
  isStill = false,
  isMasked = false,
  className,
}: StickerImageProps) => {
  const [hasFailed, setFailed] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const isPlaying = usePlaysStickers(isHovered) && !isStill;
  const { id, name, description, format_type: format } = sticker;

  const label = intl.formatToPlainString(t.STICKER_A11Y_LABEL, {
    stickerName: description ? `${name}, ${description}` : name,
  });

  const finishLoading = () => setLoading(false);

  const renderPicture = () => {
    if (hasFailed) {
      return (
        <div className={styles.failed}>
          <StickerSadIcon size="custom" width={20} height={20} color="var(--text-default)" />

          {size >= MIN_TEXT_SIZE && (
            <Text variant="body-sm/normal" color="text-default">
              {intl.string(t.STICKER_ASSET_LOAD_ERROR)}
            </Text>
          )}
        </div>
      );
    }

    if (format === StickerFormatType.Lottie) {
      return (
        <LottieAnimation
          key={id}
          className={styles.picture}
          shouldAnimate={isPlaying}
          importData={async () => {
            try {
              return await loadAnimation(id);
            } catch (error) {
              setFailed(true);

              throw error;
            } finally {
              finishLoading();
            }
          }}
        />
      );
    }

    return (
      <img
        className={styles.picture}
        src={getStickerURL(sticker, size, { isStill: !isPlaying }) ?? undefined}
        alt=""
        draggable={false}
        onLoad={finishLoading}
        onError={() => {
          setFailed(true);
          finishLoading();
        }}
      />
    );
  };

  return (
    <div
      role="img"
      aria-label={hasFailed ? intl.string(t.ERROR_LOADING_STICKER) : label}
      className={clsx(styles.sticker, isMasked && styles.masked, className)}
      style={{ width: size, height: size }}
    >
      {renderPicture()}
      {isLoading && <div className={styles.loading} />}
    </div>
  );
};
