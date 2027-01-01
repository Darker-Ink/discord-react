import clsx from 'clsx';
import { CropImage, type CropImageProps } from './CropImage';
import styles from './CropPreview.module.css';

/** The image behind the part that stays. */
export const CropPreview = ({ crop, disabled }: CropImageProps) => (
  <>
    <CropImage crop={crop} disabled={disabled} />
    {crop.layout && <div className={clsx(styles.outline, styles[crop.shape.outline])} style={crop.layout.crop} />}
  </>
);
