import { useContext, useImperativeHandle, type Ref, type RefObject } from 'react';
import clsx from 'clsx';
import {
  AccessibilityPreferencesContext,
  ListNavigatorContainer,
  ListNavigatorProvider,
  ListOrientation,
  scrollbarStyles,
  useListNavigator,
} from '@discord-mana/components';
import type { CommandOptionUpload } from '../../core/uploads';
import { ChannelAttachmentUpload } from './ChannelAttachmentUpload';
import styles from './ChannelAttachmentArea.module.css';

const resolved = () => Promise.resolve();

export interface MessageUploadsHandle {
  /** For the arrow keys, which go on from there. */
  focusFirst: () => void;
}

export interface MessageUploadsProps {
  ref?: Ref<MessageUploadsHandle>;
  /** Their ids are only for telling them apart. */
  uploads: CommandOptionUpload[];
  onToggleSpoiler?: (id: string) => void;
  onModify?: (id: string) => void;
  onRemove: (id: string) => void;
  onClear?: () => void;
}

/** The files that go with the message, above the input. */
export const MessageUploads = ({
  ref: handleRef,
  uploads,
  onToggleSpoiler,
  onModify,
  onRemove,
  onClear,
}: MessageUploadsProps) => {
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);
  const navigator = useListNavigator({
    id: 'attachments',
    isEnabled: keyboardModeEnabled,
    orientation: ListOrientation.HORIZONTAL,
    scrollToStart: resolved,
    scrollToEnd: resolved,
  });
  useImperativeHandle(handleRef, () => ({ focusFirst: () => void navigator.focusFirstVisibleItem() }), [navigator]);
  if (uploads.length === 0) return null;
  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref, ...props }) => (
          <ul
            ref={ref as RefObject<HTMLUListElement | null>}
            {...props}
            className={clsx(styles.channelAttachmentArea, scrollbarStyles.scrollbarGhost)}
          >
            {uploads.map((upload) => (
              <ChannelAttachmentUpload
                key={upload.id}
                upload={upload}
                onToggleSpoiler={onToggleSpoiler && (() => onToggleSpoiler(upload.id))}
                onModify={onModify && (() => onModify(upload.id))}
                onRemove={() => onRemove(upload.id)}
                onClearAll={onClear}
              />
            ))}
          </ul>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};

MessageUploads.displayName = 'MessageUploads';
