import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Checkbox, Modal, SearchBar, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useOverrideOptions } from '@/features/server-settings/pages/integrations/hooks/useOverrideOptions';
import {
  MAX_OVERRIDES,
  toOverrideKey,
  type Override,
  type Overrides,
} from '@/features/server-settings/pages/integrations/lib/overrides';
import { OverrideName } from './OverrideName';
import styles from './AddOverridesModal.module.css';

const ROW_HEIGHT = 36;

interface AddOverridesModalProps extends ModalRenderProps {
  guild: Guild;
  isForChannels: boolean;

  /** These aren't offered again. */
  overrides: Overrides;

  onAdd: (added: Override[]) => void;
}

/** Picks roles and members, or channels, that should get an override. They're allowed at first. */
export const AddOverridesModal = ({ guild, isForChannels, overrides, onAdd, ...props }: AddOverridesModalProps) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Overrides>({});

  const options = useOverrideOptions(guild, isForChannels, query).filter(
    (option) => !(toOverrideKey(option) in overrides),
  );

  const added = Object.values(selected);
  const isFull = added.length + Object.keys(overrides).length >= MAX_OVERRIDES;

  const placeholder = intl.string(
    isForChannels
      ? t.INTEGRATIONS_APPLICATION_COMMAND_CHANNEL_SEARCH_PLACEHOLDER
      : t.INTEGRATIONS_APPLICATION_COMMAND_ROLE_MEMBER_SEARCH_PLACEHOLDER,
  );

  const toggle = (option: Override) => {
    const key = toOverrideKey(option);
    const { [key]: known, ...rest } = selected;

    setSelected(known ? rest : { ...selected, [key]: option });
  };

  const add = () => {
    onAdd(added);
    props.onClose();
  };

  return (
    <Modal
      {...props}
      aria-label={intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_PERMISSIONS_MODIFY)}
      title={intl.string(
        isForChannels
          ? t.INTEGRATIONS_APPLICATION_COMMAND_CHANNEL_ADD_BUTTON
          : t.INTEGRATIONS_APPLICATION_COMMAND_ROLE_MEMBER_ADD_BUTTON,
      )}
      subtitle={isFull ? intl.string(t.INTEGRATIONS_APPLICATION_PERMISSIONS_MAX) : undefined}
      input={
        <SearchBar
          query={query}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={setQuery}
          onClear={() => setQuery('')}
        />
      }
      actions={[
        { variant: 'secondary', text: intl.string(t.CANCEL), onClick: props.onClose },
        { variant: 'primary', text: intl.string(t.ADD), disabled: added.length === 0, onClick: add },
      ]}
      listProps={{
        sections: [options.length],
        rowHeight: ROW_HEIGHT,
        sectionHeight: ROW_HEIGHT,

        renderRow: ({ row }) => {
          const option = options[row]!;
          const key = toOverrideKey(option);

          return (
            <div key={key} className={styles.item}>
              <Checkbox
                checked={key in selected}
                disabled={isFull && !(key in selected)}
                label={<OverrideName guild={guild} id={option.id} type={option.type} />}
                onChange={() => toggle(option)}
              />
            </div>
          );
        },
      }}
    />
  );
};
