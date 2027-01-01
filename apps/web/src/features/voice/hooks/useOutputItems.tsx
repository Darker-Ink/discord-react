import { intl, t } from '@discord/i18n';
import { renderVolumeItem } from '@/features/voice/lib/renderVolumeItem';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useDeviceItem } from './useDeviceItem';
import { MAX_SLIDER_VOLUME } from '@/shared/lib/volumeScale';

/** How the user hears others, for menus. They read their children, so these can't be components. */
export const useOutputItems = () => {
  const volume = useClientStore('voiceSettings', ({ settings }) => settings.outputVolume);
  const devices = useDeviceItem('output');

  return {
    devices,

    volume: renderVolumeItem({
      id: 'output',
      label: intl.string(t.FORM_LABEL_OUTPUT_VOLUME),
      volume,
      max: MAX_SLIDER_VOLUME,
      onChange: (outputVolume) => client.voice.setSettings({ outputVolume }),
    }),
  };
};
