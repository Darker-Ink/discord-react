import { MaxLength } from '@discord/core';
import type { ChannelType } from 'discord-api-types/v10';
import { useLayoutEffect, useRef } from 'react';
import { formatChannelName } from '@/shared/lib/channels';

interface ChannelNameInput {
  type: ChannelType;
  value: string;
  onChange: (name: string) => void;
}

/** Turns a name into something Discord allows while it's typed, and keeps the caret where it was. */
export const useChannelNameInput = ({ type, value, onChange }: ChannelNameInput) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<number>(null);

  useLayoutEffect(() => {
    if (caretRef.current !== null) {
      inputRef.current?.setSelectionRange(caretRef.current, caretRef.current);
      caretRef.current = null;
    }
  }, [value]);

  /** `caret` is where the caret is in what was typed. It moves when characters before it are taken out. */
  const change = (typed: string, caret: number) => {
    caretRef.current = formatChannelName(type, typed.slice(0, caret)).length;
    onChange(formatChannelName(type, typed).slice(0, MaxLength.ChannelName));
  };

  return {
    inputRef,
    onType: (typed: string) => change(typed, inputRef.current?.selectionStart ?? typed.length),

    insertEmoji: (emoji: string) => {
      const start = inputRef.current?.selectionStart ?? value.length;
      const end = inputRef.current?.selectionEnd ?? value.length;

      change(value.slice(0, start) + emoji + value.slice(end), start + emoji.length);
      inputRef.current?.focus();
    },
  };
};
