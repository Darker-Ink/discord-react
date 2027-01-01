import { intl, t } from '@discord/i18n';
import { Select } from 'discord-mana';
import { voiceSetting } from '@/features/settings/pages/voice-and-video/lib/voiceSetting';

const noiseSuppression = voiceSetting('noiseSuppression');

/** What the browser does against noise, or nothing. */
export const NoiseSuppression = () => (
  <Select
    label={intl.string(t.NOISE_SUPPRESSION)}
    description={intl.string(t.USER_SETTINGS_NOISE_SUPPRESSION_DESC)}
    layout="horizontal"
    fullWidth
    selectionMode="single"
    options={[
      { id: 'standard', value: true, label: intl.string(t.USER_SETTINGS_NOISE_CANCELLATION_STANDARD) },
      { id: 'disabled', value: false, label: intl.string(t.USER_SETTINGS_NOISE_CANCELLATION_DISABLED) },
    ]}
    value={noiseSuppression.useValue()}
    onSelectionChange={(isOn) => noiseSuppression.setValue(Boolean(isOn))}
  />
);
