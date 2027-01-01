import { Children, Fragment, type ReactNode } from 'react';
import styles from './DotList.module.css';

interface DotListProps {
  gap?: number;
  children: ReactNode;
}

/** Things in a row with dots between them. Ones that aren't there get no dot. */
export const DotList = ({ gap = 0, children }: DotListProps) => (
  <div className={styles.row} style={{ gap }}>
    {Children.toArray(children)
      .filter(Boolean)
      .map((child, index) => (
        <Fragment key={index}>
          {index > 0 && <span className={styles.dot} />}
          <span>{child}</span>
        </Fragment>
      ))}
  </div>
);
