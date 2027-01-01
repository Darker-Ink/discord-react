import type { Channel } from '@discord/core';
import { typing } from '@discord/settings';
import { useStore } from 'zustand';
import { pinnedTypistStore, useCustomStyle, type CustomTypist } from '@/features/typing-indicator';
import { useTypists } from './useTypists';

interface TypingLine {
  names: string[];

  /** Someone who's typing alone and made an indicator of their own. */
  customTypist: CustomTypist | null;
}

/** What the line above the input says about who's typing. */
export const useTypingLine = (channel: Channel): TypingLine => {
  const typists = useTypists(channel);
  const [first] = typists;
  const hasCustomStyles = typing.use('customIndicators');
  const isStyled = hasCustomStyles && typists.length === 1;
  const style = useCustomStyle(channel, isStyled ? first.userId : undefined);
  const pinned = useStore(pinnedTypistStore, (state) => state.pinned);

  if (pinned?.channelId === channel.id) {
    return { names: [pinned.typist.name], customTypist: pinned.typist };
  }

  return { names: typists.map(({ name }) => name), customTypist: isStyled && style ? { ...first, style } : null };
};
