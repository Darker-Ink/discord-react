import { intl, t } from '@discord/i18n';
import { Modal, RadioGroup, TextButton, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { ignoreDevice } from '@/features/voice/lib/ignoredDevices';
import { client } from '@/shared/lib/client';

interface NewDeviceModalProps extends ModalRenderProps {
  name: string;

  /** Left out for a device without a microphone. */
  inputDeviceId?: string;

  /** Left out for a device without speakers. */
  outputDeviceId?: string;
}

type Use = 'both' | 'input' | 'output';

const getOptions = () => [
  { name: intl.string(t.CONNECTED_DEVICE_DETECTED_OPTION_INPUT_AND_OUTPUT), value: 'both' as const },
  { name: intl.string(t.CONNECTED_DEVICE_DETECTED_OPTION_INPUT), value: 'input' as const },
  { name: intl.string(t.CONNECTED_DEVICE_DETECTED_OPTION_OUTPUT), value: 'output' as const },
];

/** For a headset, microphone or speakers that were connected during a call. */
export const NewDeviceModal = ({ name, inputDeviceId, outputDeviceId, ...props }: NewDeviceModalProps) => {
  const hasBoth = inputDeviceId !== undefined && outputDeviceId !== undefined;
  const [use, setUse] = useState<Use>('both');

  const getText = () => {
    if (hasBoth) {
      return t.CONNECTED_DEVICE_DETECTED_INPUT_AND_OUTPUT_BODY;
    }

    return inputDeviceId === undefined
      ? t.CONNECTED_DEVICE_DETECTED_OUTPUT_BODY
      : t.CONNECTED_DEVICE_DETECTED_INPUT_BODY;
  };

  const switchDevice = () => {
    client.voice.setSettings({
      ...(inputDeviceId !== undefined && use !== 'output' && { inputDeviceId }),
      ...(outputDeviceId !== undefined && use !== 'input' && { outputDeviceId }),
    });

    props.onClose();
  };

  const ignore = () => {
    ignoreDevice(name);
    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.CONNECTED_DEVICE_DETECTED_TITLE)}
      subtitle={intl.format(getText(), { name })}
      actionBarInput={
        <TextButton text={intl.formatToPlainString(t.IGNORE_THIS_DEVICE, { device: name })} onClick={ignore} />
      }
      actions={[
        {
          text: intl.string(t.CONNECTED_DEVICE_DETECTED_CANCEL_BUTTON),
          variant: 'secondary',
          onClick: props.onClose,
        },
        { text: intl.string(t.CONNECTED_DEVICE_DETECTED_CONFIRM_BUTTON), variant: 'primary', onClick: switchDevice },
      ]}
    >
      {hasBoth && <RadioGroup value={use} onChange={setUse} options={getOptions()} />}
    </Modal>
  );
};
