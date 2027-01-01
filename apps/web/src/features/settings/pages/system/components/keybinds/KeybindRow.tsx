import { intl, t } from '@discord/i18n';
import type { Keybind } from '@discord/settings';
import { Field, HiddenVisually, IconButton, Select, SwitchControl, Text, Tooltip, TrashIcon } from 'discord-mana';
import { useId } from 'react';
import { changeKeybind, KEYBIND_ACTIONS, KeybindRecorder, removeKeybind } from '@/features/keybinds';
import { KeybindChannel } from './KeybindChannel';
import { KeybindWarning } from './KeybindWarning';
import styles from './KeybindRow.module.css';

interface KeybindRowProps {
  keybind: Keybind;
}

const getOptions = () => KEYBIND_ACTIONS.map(({ id, label }) => ({ id, value: id, label: intl.string(label) }));

const KeybindSwitch = ({ keybind }: KeybindRowProps) => {
  const labelId = useId();
  const { id, isEnabled } = keybind;
  const action = KEYBIND_ACTIONS.find((other) => other.id === keybind.action);
  const actionName = action ? intl.string(action.label) : keybind.action;

  return (
    <Tooltip
      text={intl.string(isEnabled ? t.USER_SETTINGS_KEYBIND_DISABLE_TOGGLE : t.USER_SETTINGS_KEYBIND_ENABLE_TOGGLE)}
      ariaHidden
    >
      <div>
        <HiddenVisually id={labelId}>
          {intl.format(
            isEnabled
              ? t.USER_SETTINGS_KEYBIND_DISABLE_TOGGLE_A11Y_LABEL
              : t.USER_SETTINGS_KEYBIND_ENABLE_TOGGLE_A11Y_LABEL,
            { actionName },
          )}
        </HiddenVisually>

        <SwitchControl
          checked={isEnabled}
          labelledBy={labelId}
          onChange={() => changeKeybind(id, { isEnabled: !isEnabled })}
        />
      </div>
    </Tooltip>
  );
};

export const KeybindRow = ({ keybind }: KeybindRowProps) => {
  const { id, action, shortcut } = keybind;
  const description = KEYBIND_ACTIONS.find((other) => other.id === action)?.description;

  return (
    <div className={styles.keybind}>
      <KeybindWarning shortcut={shortcut} />

      <div className={styles.action}>
        <Select
          selectionMode="single"
          label={intl.string(t.USER_SETTINGS_KEYBINDS_KEYBIND_ACTION)}
          value={action}
          options={getOptions()}
          onSelectionChange={(next) => next && changeKeybind(id, { action: next })}
        />
      </div>

      <div className={styles.shortcut}>
        <Field label={intl.string(t.USER_SETTINGS_KEYBINDS_KEYBIND)} layout="vertical">
          <KeybindRecorder shortcut={shortcut} onChange={(next) => changeKeybind(id, { shortcut: next })} />
        </Field>
      </div>

      <div className={styles.controls}>
        <IconButton
          variant="icon-only"
          icon={TrashIcon}
          aria-label={intl.string(t.REMOVE_KEYBIND)}
          onClick={() => removeKeybind(id)}
        />

        <KeybindSwitch keybind={keybind} />
      </div>

      <Text variant="body-xs/normal" color="text-subtle" className={styles.description}>
        {description && intl.string(description)}
      </Text>

      {action === 'switch-to-voice-channel' && <KeybindChannel keybind={keybind} />}
    </div>
  );
};
