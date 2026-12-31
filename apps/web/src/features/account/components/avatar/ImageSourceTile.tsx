import { useRef, type ChangeEvent, type ComponentType } from 'react';
import { Clickable, Text, type IconProps } from 'discord-mana';
import styles from './ImageSourceTile.module.css';

interface TileProps {
  icon: ComponentType<IconProps<'color'>>;
  label: string;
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
export const ImageSourceTile = ({ icon: Icon, label, onClick, accept, onFile }: UploadTileProps | ButtonTileProps) => {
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
      <Clickable className={styles.tile} onClick={onClick ?? (() => inputRef.current?.click())}>
        <Icon size="md" color="currentColor" />

        <Text variant="body-sm/semibold" color="text-strong">
          {label}
        </Text>
      </Clickable>

      {onFile && <input ref={inputRef} type="file" hidden accept={accept} onChange={handleChange} />}
    </>
  );
};
