import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { FocusRing, ImageFileUpIcon, PencilIcon, useGuildProfileAssets } from 'discord-mana';
import { useRef } from 'react';
import { ImageInput } from '@/shared/components/ImageUpload';
import styles from './BannerImageOption.module.css';

const WIDTH = 300;

interface BannerImageOptionProps {
  guildId: string;

  /** A hash, or a data URI for one that's new. */
  banner: string | null;

  isSelected: boolean;
  disabled: boolean;
  onSelect: (dataUri: string) => void;
}

export const BannerImageOption = ({ guildId, banner, isSelected, disabled, onSelect }: BannerImageOptionProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const assets = useGuildProfileAssets();
  const isNew = banner?.startsWith('data:');

  const url =
    banner && !isNew
      ? assets.guildDiscoverySplashURL({ guildId, splash: banner, size: WIDTH * window.devicePixelRatio })
      : banner;

  return (
    <div
      ref={ref}
      className={styles.option}
      role="radio"
      aria-checked={isSelected}
      aria-disabled={disabled}
      aria-label={intl.string(t.UPLOAD)}
      tabIndex={!disabled && isSelected ? 0 : -1}
      onKeyDown={(event) => {
        if (!disabled && (event.key === ' ' || event.key === 'Enter')) {
          event.preventDefault();
          ref.current?.querySelector('input')?.click();
        }
      }}
    >
      <FocusRing focusTarget={ref} ringTarget={ref}>
        <div className={clsx(styles.frame, isSelected && styles.selected)}>
          <div className={clsx(styles.box, disabled && styles.disabled)}>
            {url ? <img className={styles.image} src={url} alt="" aria-hidden /> : <ImageFileUpIcon size="md" />}

            <div className={styles.overlay}>
              <PencilIcon size="custom" width={20} height={20} color="white" />
            </div>

            <ImageInput disabled={disabled} aria-label={intl.string(t.UPLOAD)} onChange={onSelect} />
          </div>
        </div>
      </FocusRing>
    </div>
  );
};
