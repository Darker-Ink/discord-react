import type { ChannelTextAreaHandle } from 'discord-mana';
import { useEffect, type RefObject } from 'react';
import { useStore } from 'zustand';
import { composerStore } from '@/features/composer/lib/composerStore';
import { useFocusOnType } from './useFocusOnType';

/** Moves the focus to the input when a reply starts, when an edit ends and when the user types somewhere else. */
export const useComposerFocus = (channelId: string, editorRef: RefObject<ChannelTextAreaHandle | null>) => {
  const isEditing = useStore(composerStore, ({ editing }) => editing?.channelId === channelId);
  const repliedId = useStore(composerStore, ({ replies }) => replies[channelId]?.messageId);

  useFocusOnType(editorRef, !isEditing);

  useEffect(() => {
    if (!isEditing) {
      editorRef.current?.focus();
    }
  }, [editorRef, isEditing, repliedId]);
};
