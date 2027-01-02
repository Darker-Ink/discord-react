import {
  ComponentType,
  UnfurledMediaItemLoadingState,
  type APIMessageComponent,
  type APIUnfurledMediaItem,
} from 'discord-api-types/v10';
import type { Message } from '@core/types';
import type { MediaKind } from './hiddenKinds';
import { getHiddenReason, readComponentScan, readEmbedScan, readFileScan, type MediaScan } from './scans';

type MessageContent = Partial<Pick<Message, 'attachments' | 'embeds' | 'components' | 'message_snapshots'>>;

const getComponentMedia = (component: APIMessageComponent): APIUnfurledMediaItem[] => {
  switch (component.type) {
    case ComponentType.Thumbnail:
      return [component.media];

    case ComponentType.MediaGallery:
      return component.items.map(({ media }) => media);

    case ComponentType.File:
      return [component.file];

    case ComponentType.Section:
      return getComponentMedia(component.accessory);

    case ComponentType.Container:
      return component.components.flatMap(getComponentMedia);

    default:
      return [];
  }
};

/** What's in the cards of apps, which can be in an embed too. */
const getAllComponentMedia = ({ components = [], embeds = [] }: MessageContent) => {
  const inEmbeds = embeds.flatMap((embed) => (embed as { components?: APIMessageComponent[] }).components ?? []);

  return [...components, ...inEmbeds].flatMap(getComponentMedia);
};

const getScans = (message: MessageContent): MediaScan[] => [
  ...(message.attachments ?? []).map(readFileScan),
  ...(message.embeds ?? []).map(readEmbedScan),
  ...getAllComponentMedia(message).map(readComponentScan),
  ...(message.message_snapshots ?? []).flatMap((snapshot) => getScans(snapshot.message as MessageContent)),
];

const hasReason = (message: MessageContent, kinds: MediaKind[], currentVersion: number | null, isUnchecked: boolean) => {
  return getScans(message).some((scan) => {
    const reason = getHiddenReason(scan, kinds, currentVersion);

    return reason !== null && (reason === 'unchecked') === isUnchecked;
  });
};

/** Whether something in it is hidden because of what Discord found. */
export const hasHiddenMedia = (message: MessageContent, kinds: MediaKind[]) => hasReason(message, kinds, null, false);

/** Whether Discord still has to check something in it for the user's settings. */
export const hasUncheckedMedia = (message: MessageContent, kinds: MediaKind[], currentVersion: number) => {
  return hasReason(message, kinds, currentVersion, true);
};

/** Discord can't check what it's still loading. */
export const isMediaLoading = (message: MessageContent) => {
  return getAllComponentMedia(message).some((media) => {
    return media.loading_state === UnfurledMediaItemLoadingState.Loading;
  });
};
