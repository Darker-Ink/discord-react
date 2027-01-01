import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { useRef } from 'react';
import { defineAlert } from '@/features/modals';
import styles from './UploadArea.module.css';
import { useWindowFileDrop } from './useWindowFileDrop';

const SPARKS = [
  [styles.sparkle, styles.firstSparkle],
  [styles.sparkle, styles.secondSparkle],
  [styles.light, styles.firstLight],
  [styles.light, styles.secondLight],
  [styles.cross, styles.firstCross],
  [styles.cross, styles.secondCross],
  [styles.pop, styles.onlyPop],
];

const PICTURES = [styles.left, styles.right, styles.middle];

const wrongType = defineAlert(() => ({
  title: intl.string(t.UPLOAD_AREA_INVALID_FILE_TYPE_TITLE),
  subtitle: intl.string(t.UPLOAD_AREA_INVALID_FILE_TYPE_HELP),
}));

interface UploadAreaProps {
  title: string;
  description: string;
  onDrop: (files: File[]) => void;
  className?: string;
}

/** Covers everything while someone drags images into the window. */
export const UploadArea = ({ title, description, onDrop, className }: UploadAreaProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { isDragging, isOver } = useWindowFileDrop(ref, { onDrop, onFolder: () => void wrongType.open() });

  return (
    <div ref={ref} className={clsx(styles.area, { [styles.dragging]: isDragging, [styles.over]: isOver }, className)}>
      <div className={styles.box}>
        {isDragging && SPARKS.map((names, index) => <div key={index} className={clsx(styles.spark, ...names)} />)}
        <div className={styles.background} />

        <div className={styles.content}>
          <div className={styles.pictures}>
            {PICTURES.map((side) => (
              <div key={side} className={styles.place}>
                <div className={clsx(styles.picture, side)} />
              </div>
            ))}
          </div>

          <div className={styles.title}>{title}</div>
          <div className={styles.description}>{description}</div>
        </div>
      </div>
    </div>
  );
};
