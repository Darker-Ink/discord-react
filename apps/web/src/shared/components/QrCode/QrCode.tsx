import { useMemo } from 'react';
import { encodeQrCode } from './encodeQrCode';
import styles from './QrCode.module.css';

export interface QrCodeProps {
  value: string;
  size?: number;

  /** The address of a picture for the middle. */
  logo?: string;

  'aria-label': string;
}

/** Always black on white, since not every app reads other colors. */
export const QrCode = ({ value, size = 128, logo, 'aria-label': label }: QrCodeProps) => {
  const modules = useMemo(() => encodeQrCode(value), [value]);

  const path = modules.flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : ''))).join('');

  return (
    <div className={styles.code} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${modules.length} ${modules.length}`} shapeRendering="crispEdges">
        <path d={path} />
      </svg>

      {logo && <img className={styles.logo} src={logo} alt="" />}
    </div>
  );
};
