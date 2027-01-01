import type { MenuControlHandle } from 'discord-mana';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { SILENCE } from '@/features/voice/lib/silence';
import { client } from '@/shared/lib/client';
import { LevelBars } from './LevelBars';

interface InputLevelProps {
  className?: string;

  /** Menus move the focus here. */
  ref?: Ref<MenuControlHandle>;
}

/** How loud the user's microphone is right now. */
export const InputLevel = ({ className, ref }: InputLevelProps) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(SILENCE);

  useImperativeHandle(ref, () => ({
    focus: () => elementRef.current?.focus(),
    blur: () => elementRef.current?.blur(),
    activate: () => false,
  }));

  useEffect(() => client.voice.watchMicrophone(setLevel), []);

  return <LevelBars ref={elementRef} tabIndex={-1} level={level} className={className} />;
};
