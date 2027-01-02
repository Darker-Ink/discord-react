import { intl, t } from '@discord/i18n';
import { MenuGroup, MenuRadioItem } from 'discord-mana';
import { IS_LIMITED, pushToTalk } from '@/features/settings/pages/voice-and-video/lib/inputProfile';
import { useInputItems, useOutputItems } from '@/features/voice';

const useInputModeItems = () => {
  const isPushToTalk = pushToTalk.useValue();

  return [
    <MenuRadioItem
      key="voice-activity"
      id="voice-activity"
      group="input-mode"
      label={intl.string(t.INPUT_MODE_VAD)}
      checked={!isPushToTalk}
      action={() => pushToTalk.setValue(false)}
    />,

    <MenuRadioItem
      key="push-to-talk"
      id="push-to-talk"
      group="input-mode"
      label={intl.string(IS_LIMITED ? t.INPUT_MODE_PTT_LIMITED : t.INPUT_MODE_PTT)}
      checked={isPushToTalk}
      action={() => pushToTalk.setValue(true)}
    />,
  ];
};

export const useVoiceMenu = () => [
  <MenuGroup key="input-mode">{useInputModeItems()}</MenuGroup>,

  <MenuGroup key="volumes">
    {useInputItems().volume}
    {useOutputItems().volume}
  </MenuGroup>,
];
