import { intl, t } from '@discord/i18n';
import { Stack, Switch } from 'discord-mana';
import { changeHardwareAcceleration } from '@/features/settings/pages/system/lib/changeHardwareAcceleration';
import { useSystemSetting } from '@/features/settings/pages/system/lib/systemSettings';
import { NoteBlock } from '@/shared/components/NoteBlock';

export const HardwareAcceleration = () => {
  const isOn = useSystemSetting('usesHardwareAcceleration');

  return (
    <Stack>
      <Switch
        label={intl.string(t.HARDWARE_ACCELERATION_ENABLE)}
        description={intl.string(t.HARDWARE_ACCELERATION_DESCRIPTION)}
        checked={isOn}
        onChange={(next) => void changeHardwareAcceleration.open({ isOn: next })}
      />

      {!isOn && <NoteBlock look="warning">{intl.string(t.HARDWARE_ACCELERATION_DISABLED_NOTICE)}</NoteBlock>}
    </Stack>
  );
};
