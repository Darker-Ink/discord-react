import { useMergeRefs, type AdvancedScrollerHandle } from 'discord-mana';
import { useEffect, useEffectEvent, type Ref } from 'react';
import { useStore } from 'zustand';
import { composerStore, focusEditor, registerMessageFocus } from '@/features/composer';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';

const PADDING = 64;

interface MessageNavigatorOptions {
  channelId: string;
  hasMoreAfter: boolean;
  scroller: Ref<AdvancedScrollerHandle>;
}

/** Lets the arrow keys go from message to message, and after the last one back to the input. */
export const useMessageNavigator = ({ channelId, hasMoreAfter, scroller }: MessageNavigatorOptions) => {
  const isEditing = useStore(composerStore, ({ editing }) => editing?.channelId === channelId);

  const { navigator, setList } = useScrollerListNavigator<AdvancedScrollerHandle>('chat-messages', {
    isEnabled: !isEditing,
    padding: PADDING,
    preserveFocusPosition: false,

    onNavigateNextAtEnd: () => {
      if (!hasMoreAfter) {
        focusEditor(channelId);
      }
    },
  });

  const focusLast = useEffectEvent(() => void navigator.focusLastVisibleItem());

  useEffect(() => registerMessageFocus(channelId, () => focusLast()), [channelId]);

  return { navigator, setScroller: useMergeRefs(scroller, setList) };
};
