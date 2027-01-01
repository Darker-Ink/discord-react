import { intl, t } from '@discord/i18n';
import { CameraIcon, Field, Text, type TextColor } from 'discord-mana';
import { useDevices, type DeviceKind, type DeviceOption } from '@/features/voice/hooks/useDevices';
import { InlineSelect } from '@/shared/components/InlineSelect';
import styles from './DeviceSelects.module.css';

interface DeviceProps {
  device: DeviceOption;
  hasIcon: boolean;
  color: TextColor;
}

const Device = ({ device: { name, detail }, hasIcon, color }: DeviceProps) => (
  <span className={styles.device}>
    {hasIcon && <CameraIcon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />}

    <Text variant="body-md/medium" color={color} lineClamp={2}>
      {detail ? `${name} - ${detail}` : name}
    </Text>
  </span>
);

interface DeviceSelectProps {
  kind: DeviceKind;
  label: string;

  /** For screen readers only. */
  isLabelHidden?: boolean;
}

const DeviceSelect = ({ kind, label, isLabelHidden = false }: DeviceSelectProps) => {
  const { options, selected, select } = useDevices(kind);
  const isCamera = kind === 'camera';

  return (
    <Field label={label} hideLabel={isLabelHidden}>
      <InlineSelect
        aria-label={label}
        isFilled
        options={options.map((device) => ({
          value: device.id,
          label: <Device device={device} hasIcon={isCamera} color="text-subtle" />,
          chosenLabel: <Device device={device} hasIcon={isCamera} color="text-default" />,
        }))}
        value={selected.id}
        disabled={isCamera && selected.isDisabled}
        onChange={select}
      />
    </Field>
  );
};

export const MicrophoneSelect = () => <DeviceSelect kind="input" label={intl.string(t.FORM_LABEL_MICROPHONE)} />;

export const SpeakerSelect = () => <DeviceSelect kind="output" label={intl.string(t.FORM_LABEL_SPEAKER)} />;

export const CameraSelect = ({ isLabelHidden }: Pick<DeviceSelectProps, 'isLabelHidden'>) => (
  <DeviceSelect kind="camera" label={intl.string(t.CAMERA_PREVIEW_CAMERA)} isLabelHidden={isLabelHidden} />
);
