import { applyInputProfile, type VoiceInputProfile, type VoiceSettings } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { confirmations } from '@discord/settings';
import { accountModals } from '@/features/account';
import { describeItems } from '@/features/settings/lib/nodes/describeItems';
import { accordion, category, custom, radio, slider, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting } from '@/features/settings/lib/values';
import { InputSensitivity } from '@/features/settings/pages/voice-and-video/components/InputSensitivity';
import { NoiseSuppression } from '@/features/settings/pages/voice-and-video/components/NoiseSuppression';
import { PushToTalkKey } from '@/features/settings/pages/voice-and-video/components/PushToTalkKey';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { voiceSetting } from './voiceSetting';

const MAX_RELEASE_DELAY = 2000;
const SECOND = 1000;

/** Browsers only tell about keys while their tab is in front. */
export const IS_LIMITED = window.desktop === undefined;

const inputProfile = voiceSetting('inputProfile');

const useIsCustom = () => inputProfile.useValue() === 'custom';

/** What counts, also when it's the profile that says so. */
const useApplied = <Name extends keyof VoiceSettings>(name: Name) => {
  return useClientStore('voiceSettings', ({ settings }) => applyInputProfile(settings)[name]);
};

const useIsPushToTalk = () => useApplied('inputMode') === 'push-to-talk';

const getMicrophoneTerms = () => [intl.string(t.INPUT_SEARCH_TERM_MICROPHONE)];
const getModeTerms = () => [intl.string(t.FORM_LABEL_INPUT_MODE), ...getMicrophoneTerms()];

const profile = radio<VoiceInputProfile>({
  key: 'voice_input_profile_setting',
  title: t.FORM_LABEL_INPUT_PROFILE,
  ...inputProfile,

  getSearchTerms: () => [
    ...getMicrophoneTerms(),
    intl.string(t.INPUT_PROFILE_STUDIO),
    intl.string(t.INPUT_PROFILE_VOICE_ISOLATION),
  ],

  useOptions: () => [
    {
      value: 'voice-isolation',
      name: intl.string(t.INPUT_PROFILE_VOICE_ISOLATION),
      desc: intl.string(t.INPUT_PROFILE_VOICE_ISOLATION_DESCRIPTION),
    },
    {
      value: 'studio',
      name: intl.string(t.INPUT_PROFILE_STUDIO),
      desc: intl.string(t.INPUT_PROFILE_STUDIO_DESCRIPTION),
    },
    {
      value: 'custom',
      name: intl.string(t.INPUT_PROFILE_CUSTOM),
      desc: intl.string(t.INPUT_PROFILE_CUSTOM_DESCRIPTION),
    },
  ],
});

const sensitivity = custom({
  key: 'voice_input_sensitivity_field_set',
  useIsShown: useIsCustom,
  Component: InputSensitivity,

  getSearchTerms: () => [
    intl.string(t.FORM_LABEL_INPUT_SENSITIVTY),
    intl.string(t.FORM_LABEL_AUTOMATIC_VAD),
    ...getMicrophoneTerms(),
  ],
});

const noiseSuppression = custom({
  key: 'voice_noise_suppression_setting',
  getSearchTerms: () => [intl.string(t.NOISE_SUPPRESSION)],
  useIsShown: useIsCustom,
  Component: NoiseSuppression,
});

const echoCancellation = toggle({
  key: 'voice_echo_cancellation_setting',
  title: t.ECHO_CANCELLATION,
  useIsShown: useIsCustom,
  ...voiceSetting('echoCancellation'),
});

const openDownload = () => void accountModals.downloadApps.open();

export const pushToTalk = toggle({
  key: 'voice_push_to_talk_setting',
  title: IS_LIMITED ? t.USER_SETTINGS_INPUT_MODE_PTT_LIMITED_LABEL : t.USER_SETTINGS_INPUT_MODE_PTT_LABEL,
  getSearchTerms: getModeTerms,

  useDescription: () =>
    useIsPushToTalk() && IS_LIMITED
      ? intl.format(t.USER_SETTINGS_INPUT_MODE_PTT_LIMITED_DESC, { onDownloadClick: openDownload })
      : undefined,

  useIsShown: () => inputProfile.useValue() !== 'studio',
  useValue: useIsPushToTalk,

  setValue: (isOn) => {
    if (isOn && IS_LIMITED) {
      void accountModals.limitedPushToTalk.open({ onDownload: openDownload });
    }

    client.voice.setSettings({ inputMode: isOn ? 'push-to-talk' : 'voice-activity' });
  },
});

const pushToTalkKey = custom({
  key: 'voice_push_to_talk_keybind_setting',
  getSearchTerms: getModeTerms,
  useIsShown: useIsPushToTalk,
  Component: PushToTalkKey,
});

const releaseDelay = slider({
  key: 'voice_push_to_talk_release_delay_setting',
  title: t.USER_SETTINGS_INPUT_MODE_PTT_RELEASE_DELAY_LABEL,
  getSearchTerms: getModeTerms,
  useIsShown: useIsPushToTalk,
  min: 0,
  max: MAX_RELEASE_DELAY,
  formatValue: (delay) => (delay >= SECOND ? `${(delay / SECOND).toFixed(2)}s` : `${delay.toFixed(0)}\u00A0ms`),
  ...voiceSetting('releaseDelay'),
});

const gainControl = toggle({
  key: 'voice_automatic_gain_control_setting',
  title: t.AUTOMATIC_GAIN_CONTROL,
  description: t.USER_SETTINGS_AUTOMATIC_GAIN_CONTROL,
  useIsShown: useIsCustom,
  ...voiceSetting('automaticGainControl'),
});

const switchWarning = toggle({
  key: 'voice_switch_channel_alert_setting',
  title: t.USER_SETTINGS_SWITCH_CHANNEL_ALERT,
  description: t.VOICE_AND_VIDEO_SWITCH_CHANNEL_ALERT_NOTE,
  ...deviceSetting(confirmations, 'switchVoiceChannel'),
});

const advanced = accordion({
  key: 'input_profile_voice_advanced_accordion',
  title: t.USER_SETTINGS_SHOW_ADVANCED_VOICE_SETTINGS,
  expandedTitle: t.USER_SETTINGS_HIDE_ADVANCED_VOICE_SETTINGS,
  useDescription: () => describeItems(useIsCustom() ? [gainControl, switchWarning] : [switchWarning]),
  items: [gainControl, switchWarning],
});

export const inputProfileCategory = category({
  key: 'voice_input_profile_category',

  items: [profile, sensitivity, noiseSuppression, echoCancellation, pushToTalk, pushToTalkKey, releaseDelay, advanced],
});
