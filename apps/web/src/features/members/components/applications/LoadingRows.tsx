import { useState } from 'react';
import rowStyles from '@/features/members/components/table/MemberRow.module.css';
import tableStyles from './ApplicationTable.module.css';
import styles from './LoadingRows.module.css';

const ROWS = 5;

const pickWidth = (min: number, range: number) => min + Math.floor(Math.random() * range);

const createRow = (_: unknown, id: number) => ({
  id,
  name: pickWidth(100, 50),
  username: pickWidth(100, 50),
  date: pickWidth(50, 25),
});

export const LoadingRows = () => {
  const [rows] = useState(() => Array.from({ length: ROWS }, createRow));

  return rows.map(({ id, name, username, date }) => (
    <tr key={id} className={rowStyles.row}>
      <td>
        <div className={styles.person}>
          <div className={styles.avatar} />
          <div className={styles.text} style={{ width: name }} />
          <div className={styles.smallText} style={{ width: username }} />
        </div>
      </td>

      <td className={tableStyles.date}>
        <div className={styles.text} style={{ width: date }} />
      </td>

      <td className={tableStyles.more} />
    </tr>
  ));
};
