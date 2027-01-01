import { intl, t } from '@discord/i18n';
import { MenuItem, MenuRadioItem } from 'discord-mana';
import { useDevices, type DeviceKind } from './useDevices';

const LABELS = { input: t.INPUT_DEVICE, output: t.OUTPUT_DEVICE, camera: t.FORM_LABEL_VIDEO_DEVICE };

/** Chooses a microphone, speaker or camera in a menu. Menus read their children, so it can't be a component. */
export const useDeviceItem = (kind: DeviceKind) => {
  const { options, selected, select } = useDevices(kind);

  return (
    <MenuItem id={`${kind}-devices`} label={intl.string(LABELS[kind])} subtext={selected.name}>
      {options.map(({ id, name, detail, isDisabled }) => (
        <MenuRadioItem
          key={id}
          id={`${kind}-${id}`}
          group={`${kind}-devices`}
          label={name}
          subtext={detail}
          disabled={isDisabled}
          checked={id === selected.id}
          action={() => select(id)}
        />
      ))}
    </MenuItem>
  );
};
