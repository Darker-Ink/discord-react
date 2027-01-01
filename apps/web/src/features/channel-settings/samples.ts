import { sampleChannels, type ModalSamples } from '@/features/modal-gallery';
import { closeLayer, hasLayer } from '@/features/settings';
import { openChannelSettings } from './lib/openChannelSettings';
import { CHANNEL_PAGE_KEYS } from './lib/pageList';

const closeLayers = () => {
  while (hasLayer()) {
    closeLayer();
  }
};

/** Every page of every channel, like `overview general`. One that's still open goes first, so that it starts afresh. */
export const samples: ModalSamples = {
  title: 'Channel settings',

  modals: Object.fromEntries(
    CHANNEL_PAGE_KEYS.flatMap((page) =>
      Object.entries(sampleChannels).map(([name, { id }]) => [
        `${page} ${name}`,

        () => {
          closeLayers();
          openChannelSettings(id, page);
        },
      ]),
    ),
  ),
};
