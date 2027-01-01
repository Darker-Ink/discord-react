import { intl, t } from '@discord/i18n';
import { CircleErrorIcon, Stack, Switch, Text } from 'discord-mana';
import { changeHardwareAcceleration } from '@/features/settings/pages/system/lib/changeHardwareAcceleration';
import { useSystemSetting } from '@/features/settings/pages/system/lib/systemSettings';
import styles from './HardwareAcceleration.module.css';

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

      {!isOn && (
        <div className={styles.warning}>
          <CircleErrorIcon className={styles.icon} color="currentColor" />

          <Text variant="body-sm/medium" color="text-default" className={styles.text}>
            {intl.string(t.HARDWARE_ACCELERATION_DISABLED_NOTICE)}
          </Text>
        </div>
      )}
    </Stack>
  );
};
