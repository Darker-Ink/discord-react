import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { APIStickerItem } from '../Message/types';
import type { MediaViewerOpenOptions } from './mediaViewerTypes';
import type { FavoritableGif } from './useGifFavoriteButton';

// English strings the media components render. Discord's client fills these from its translations.
export const DEFAULT_MEDIA_I18N = {
  IMAGE: 'Image',
  VIDEO: 'Video',
  IMAGE_FAILED_TO_LOAD: 'Image failed to load.',
  IMAGE_NOT_FOUND: 'Image not found',
  IMAGE_DESCRIPTION_ALT_TEXT: 'Image Description (Alt Text)',
  ALT: 'ALT',
  SPOILER: 'Spoiler',
  MAY_CONTAIN_SENSITIVE_CONTENT: 'May contain sensitive content',
  REVEAL_SENSITIVE_CONTENT: 'Reveal sensitive content',
  CONTENT_WARNING_SENSITIVE: 'Content Warning: This may contain sensitive content',
  DOWNLOAD: 'Download',
  MODIFY_ATTACHMENT: 'Modify Attachment',
  DELETE: 'Delete',
  REMOVE_MESSAGE_ATTACHMENT: 'Remove Message Attachment',
  PLAY: 'Play',
  PAUSE: 'Pause',
  PLAY_AGAIN: 'Play again',
  FULL_SCREEN: 'Full screen',
  ENTER_FULL_SCREEN: 'Full Screen',
  EXIT_FULL_SCREEN: 'Exit Full Screen',
  CONTROL_VOLUME: 'Control volume',
  VOICE_MESSAGE: 'Voice Message',
  PLAY_VOICE_MESSAGE: 'Play voice message',
  PAUSE_VOICE_MESSAGE: 'Pause voice message',
  PLAYBACK_RATE: (rate: number) => `Change playback speed. Current speed is ${rate}x`,
  ATTACHMENT_FILE_TYPE: (fileType: string) => `Attachment file type: ${fileType}`,
  UNKNOWN: 'unknown',
  PREVIOUS: 'Previous',
  NEXT: 'Next',
  CLOSE: 'Close',
  ZOOM_IN: 'Zoom In',
  ZOOM_OUT: 'Zoom Out',
  FORWARD: 'Forward',
  SAVE_IMAGE: 'Save Image',
  SAVE_VIDEO: 'Save Video',
  OPEN_IN_BROWSER: 'Open in Browser',
  MORE: 'More',
  COPY_IMAGE: 'Copy Image',
  COPY_MEDIA_LINK: 'Copy Media Link',
  VIEW_DETAILS: 'View Details',
  FILENAME: 'Filename',
  SIZE: 'Size',
  DESCRIPTION_ALT_TEXT: 'Description (Alt Text)',
  MEDIA_DETAILS_SIZE: (width: number | null | undefined, height: number | null | undefined, fileSize: string) =>
    `${width}x${height} (${fileSize})`,
  FILE_SIZE_MB: (size: number) => `${size} MB`,
  FILE_SIZE_GB: (size: number) => `${size} GB`,
  COPY_ATTACHMENT_ID: 'Copy Attachment ID',
  COPIED_TO_CLIPBOARD: 'Copied to clipboard.',
  LINK_COPIED: 'Link Copied!',
  UNABLE_TO_COPY_LINK: 'Unable to copy link',
  IMAGE_COPIED: 'Image Copied!',
  UNABLE_TO_COPY_IMAGE: 'Unable to copy image',
  MEDIA_VIEWER_MODAL: 'Media Viewer Modal',
  MEDIA_VIEWER_ITEM: (page: number, total: number) => `Item ${page} of ${total}`,
  MEDIA_VIEWER_ITEM_CURRENT: (page: number, total: number) => `Item ${page} of ${total} (current)`,
};

export type MediaI18n = typeof DEFAULT_MEDIA_I18N;

export interface TextFileRenderProps {
  url: string;
  fileName: string;
  fileSize: number;
  contentType?: string;
  className?: string;
  /** The card, for when the file doesn't load. */
  fallback: ReactNode;
}

export interface SensitiveMediaLock {
  /** Known to be a teen, so there's no button to show it. */
  isTeen: boolean;
  /** They have to show their age first: what the button does instead. */
  onAgeCheck?: () => void;
}

export interface MediaContextValue {
  i18n: MediaI18n;
  /** The "Show image descriptions" accessibility setting: renders the ALT badge / alt text under media. */
  viewImageDescriptions: boolean;
  /** "Automatically play GIFs when Discord is focused". */
  gifAutoPlay: boolean;
  /** "Show images and videos that are uploaded directly to Discord" (when off, attachments render as files). */
  inlineAttachmentMedia: boolean;
  /** "Show images and videos posted as links in chat". */
  inlineEmbedMedia: boolean;
  /** "Play animated emoji". Otherwise they only play under the pointer. */
  animateEmoji: boolean;
  /** Whether the window has focus; animated media only plays while it does. Tracks the real window when unset. */
  isWindowFocused?: boolean;
  /**
   * Opens the media viewer for the clicked media. Defaults to the package's MediaViewer when a
   * `MediaViewerProvider` is mounted; set it to route clicks elsewhere.
   */
  openMediaViewer?: (options: MediaViewerOpenOptions) => void;
  /** Shows a text file in the message. Without it, text files are cards like other files. */
  renderTextFile?: (props: TextFileRenderProps) => ReactNode;
  /** Draws a message's sticker, at a size in pixels. Without it, Lottie stickers only show their name. */
  renderSticker?: (sticker: APIStickerItem, size: number) => ReactNode;
  /** The star over GIFs in messages. Without it there's none. */
  renderGifFavoriteButton?: (gif: FavoritableGif) => ReactNode;
  /** Set when the user can't show sensitive media that's blurred. */
  sensitiveMediaLock?: SensitiveMediaLock;
}

export const DEFAULT_MEDIA_CONTEXT: MediaContextValue = {
  i18n: DEFAULT_MEDIA_I18N,
  viewImageDescriptions: false,
  gifAutoPlay: true,
  inlineAttachmentMedia: true,
  inlineEmbedMedia: true,
  animateEmoji: true,
  isWindowFocused: undefined,
  openMediaViewer: undefined,
  renderTextFile: undefined,
  renderSticker: undefined,
  renderGifFavoriteButton: undefined,
  sensitiveMediaLock: undefined,
};

export const MediaContext = createContext<MediaContextValue>(DEFAULT_MEDIA_CONTEXT);

MediaContext.displayName = 'MediaContext';

export const useMediaContext = () => useContext(MediaContext);

export type MediaContextProviderProps = Partial<Omit<MediaContextValue, 'i18n'>> & {
  i18n?: Partial<MediaI18n>;
  children?: ReactNode;
};

// Overrides parts of the surrounding media settings; anything left out is inherited.
export const MediaContextProvider = ({ children, i18n, ...overrides }: MediaContextProviderProps) => {
  const parent = useContext(MediaContext);
  const {
    viewImageDescriptions,
    gifAutoPlay,
    inlineAttachmentMedia,
    inlineEmbedMedia,
    animateEmoji,
    isWindowFocused,
    openMediaViewer,
    renderTextFile,
    renderSticker,
    renderGifFavoriteButton,
    sensitiveMediaLock,
  } = overrides;
  const overridesViewer = 'openMediaViewer' in overrides;
  const value = useMemo<MediaContextValue>(
    () => ({
      i18n: i18n != null ? { ...parent.i18n, ...i18n } : parent.i18n,
      viewImageDescriptions: viewImageDescriptions ?? parent.viewImageDescriptions,
      gifAutoPlay: gifAutoPlay ?? parent.gifAutoPlay,
      inlineAttachmentMedia: inlineAttachmentMedia ?? parent.inlineAttachmentMedia,
      inlineEmbedMedia: inlineEmbedMedia ?? parent.inlineEmbedMedia,
      animateEmoji: animateEmoji ?? parent.animateEmoji,
      isWindowFocused: isWindowFocused ?? parent.isWindowFocused,
      openMediaViewer: overridesViewer ? openMediaViewer : parent.openMediaViewer,
      renderTextFile: renderTextFile ?? parent.renderTextFile,
      renderSticker: renderSticker ?? parent.renderSticker,
      renderGifFavoriteButton: renderGifFavoriteButton ?? parent.renderGifFavoriteButton,
      sensitiveMediaLock: sensitiveMediaLock ?? parent.sensitiveMediaLock,
    }),
    [
      parent,
      i18n,
      viewImageDescriptions,
      gifAutoPlay,
      inlineAttachmentMedia,
      inlineEmbedMedia,
      animateEmoji,
      isWindowFocused,
      openMediaViewer,
      overridesViewer,
      renderTextFile,
      renderSticker,
      renderGifFavoriteButton,
      sensitiveMediaLock,
    ],
  );
  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
};

MediaContextProvider.displayName = 'MediaContextProvider';
