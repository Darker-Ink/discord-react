import { createQrCode } from '@discord-react/core';
import { Spinner } from 'discord-mana';
import { useMemo } from 'react';
import logoUrl from '@/features/auth/assets/qr-code-logo.png?url';
import styles from './QrCode.module.css';

/** The dark squares, as one path. */
const createPath = (text: string) => {
  const rows = createQrCode(text);

  const squares = rows.flatMap((row, y) => {
    return row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : ''));
  });

  return { size: rows.length, path: squares.join('') };
};

const Code = ({ text }: { text: string }) => {
  const { size, path } = useMemo(() => createPath(text), [text]);

  return (
    <div className={styles.code} role="img" aria-label="QR code to log in with the Discord mobile app">
      <svg className={styles.squares} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <path d={path} />
      </svg>

      <img className={styles.logo} src={logoUrl} alt="" />
    </div>
  );
};

/** Spins until there's a text. */
export const QrCode = ({ text }: { text: string | null }) => (
  <div className={styles.frame}>
    {text === null ? <Spinner aria-label="QR code login is loading" /> : <Code text={text} />}
  </div>
);
