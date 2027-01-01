import { useRef, type ChangeEvent, type ComponentType, type ReactNode } from 'react';
import clsx from 'clsx';
import { intl, t } from '@discord/i18n';
import { Clickable, HiddenVisually, NitroWheelIcon, Text, type IconProps } from 'discord-mana';
import styles from './ImageSourceTile.module.css';

interface TileProps {
  icon: ComponentType<IconProps<'color'>>;
  label: string;

  /** Behind the icon and the label. */
  background?: ReactNode;

  /** Shows that only people with Nitro can use the image. */
  needsNitro?: boolean;

  onHoverChange?: (isHovered: boolean) => void;
}

interface UploadTileProps extends TileProps {
  /** Like ".png,.jpg". */
  accept: string;

  onFile: (file: File) => void;
  onClick?: undefined;
}

interface ButtonTileProps extends TileProps {
  onClick: () => void;
  accept?: undefined;
  onFile?: undefined;
}

/** A big button, which asks for a file when it has `onFile`. */
export const ImageSourceTile = ({
  icon: Icon,
  label,
  background,
  needsNitro = false,
  onHoverChange,
  onClick,
  accept,
  onFile,
}: UploadTileProps | ButtonTileProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const file = input.files?.[0];

    // Without this, picking the same file again does nothing.
    input.value = '';

    if (file) {
      onFile?.(file);
    }
  };

  return (
    <>
      <Clickable
        className={clsx(styles.tile, { [styles.plain]: !background })}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onClick={onClick ?? (() => inputRef.current?.click())}
      >
        {background && <div className={styles.background}>{background}</div>}

        <div className={styles.content}>
          <Icon size="md" color="currentColor" />

          <Text
            className={clsx(styles.label, { [styles.withIcon]: needsNitro })}
            variant="body-sm/semibold"
            color="text-strong"
          >
            {needsNitro && <NitroWheelIcon className={styles.nitroIcon} size="xs" color="currentColor" />}
            {label}
          </Text>

          {needsNitro && (
            <HiddenVisually>{`, ${intl.string(t.PROFILE_CUSTOMIZATION_NITRO_ICON_TOOLTIP)}`}</HiddenVisually>
          )}
        </div>
      </Clickable>

      {onFile && <input ref={inputRef} type="file" hidden accept={accept} onChange={handleChange} />}
    </>
  );
};
