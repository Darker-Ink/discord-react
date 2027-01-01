import clsx from 'clsx';
import type { MenuControlHandle } from 'discord-mana';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { client } from '@/shared/lib/client';
import styles from './InputLevel.module.css';

/** In decibels. Nothing is quieter. */
const SILENCE = -100;

interface InputLevelProps {
  className?: string;

  /** Menus move the focus here. */
  ref?: Ref<MenuControlHandle>;
}

/** How loud the user's microphone is right now, in small bars. */
export const InputLevel = ({ className, ref }: InputLevelProps) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(SILENCE);

  useImperativeHandle(ref, () => ({
    focus: () => elementRef.current?.focus(),
    blur: () => elementRef.current?.blur(),
    activate: () => false,
  }));

  useEffect(() => client.voice.watchMicrophone(setLevel), []);

  return (
    <div ref={elementRef} tabIndex={-1} className={clsx(styles.meter, className)}>
      <div className={styles.rest} style={{ insetInlineStart: `${level - SILENCE}%` }} />
    </div>
  );
};
