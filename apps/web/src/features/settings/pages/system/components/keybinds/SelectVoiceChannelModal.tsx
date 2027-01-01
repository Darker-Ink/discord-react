import { intl, t } from '@discord/i18n';
import { Modal, Text, TextInput, type ListScrollerHandle, type ModalProps, type ModalRenderProps } from 'discord-mana';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { findVoiceChannels, QuickSwitcherRow } from '@/features/account';
import styles from './SelectVoiceChannelModal.module.css';

const ROW_HEIGHT = 34;
const EMPTY_HEIGHT = 52;

interface SelectVoiceChannelModalProps extends ModalRenderProps {
  /** Without a channel when Enter is pressed and nothing was found. */
  onSelect: (channelId: string | undefined) => void;
}

const NoResults = () => (
  <div className={styles.empty}>
    <Text variant="body-md/medium" color="text-muted">
      {intl.string(t.USER_SETTINGS_KEYBINDS_SEARCH_NO_RESULTS_FOUND)}
    </Text>
  </div>
);

export const SelectVoiceChannelModal = ({ onSelect, onClose, ...props }: SelectVoiceChannelModalProps) => {
  const listId = useId();
  const listRef = useRef<ListScrollerHandle>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const channels = useMemo(() => findVoiceChannels(query.trim()), [query]);

  useEffect(() => {
    const list = listRef.current;

    if (list && !list.isItemVisible(0, active, true)) {
      list.scrollToIndex({ section: 0, row: active });
    }
  }, [active]);

  const select = (row: number) => {
    onSelect(channels[row]?.id);
    onClose();
  };

  const search = (next: string) => {
    setQuery(next);
    setActive(0);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowUp':
        setActive(active === 0 ? Math.max(channels.length - 1, 0) : active - 1);

        break;

      case 'ArrowDown':
        setActive(active >= channels.length - 1 ? 0 : active + 1);

        break;

      case 'Enter':
        select(active);

        break;

      default:
        return;
    }

    event.preventDefault();
  };

  const listProps: ModalProps['listProps'] =
    channels.length > 0 || query === ''
      ? {
          ref: listRef,
          innerId: listId,
          innerRole: 'listbox',
          innerAriaLabel: intl.string(t.USER_SETTINGS_KEYBIND_VOICE_CHANNEL_RESULTS),
          sections: [channels.length],
          sectionHeight: 0,
          rowHeight: ROW_HEIGHT,

          renderRow: ({ row }) => (
            <QuickSwitcherRow
              key={channels[row].id}
              id={channels[row].id}
              // With its category, which the quick switcher leaves out for voice channels.
              row={{ ...channels[row], type: 'textChannel' }}
              isSelected={row === active}
              hasSmallServerName
              onHover={() => setActive(row)}
              onClick={() => select(row)}
            />
          ),
        }
      : { sections: [1], sectionHeight: 0, rowHeight: EMPTY_HEIGHT, renderRow: () => <NoResults key="empty" /> };

  return (
    <Modal
      {...props}
      onClose={onClose}
      title={intl.string(t.USER_SETTINGS_KEYBINDS_SELECT_VOICE_CHANNEL)}
      subtitle={intl.string(t.USER_SETTINGS_KEYBIND_SWITCH_SERVER_SETTINGS_SECTION)}
      input={
        <TextInput
          autoFocus
          role="combobox"
          aria-controls={listId}
          aria-expanded={channels.length > 0}
          aria-activedescendant={channels[active]?.id}
          aria-autocomplete="list"
          spellCheck={false}
          placeholder={intl.string(t.USER_SETTINGS_KEYBINDS_SEARCH_VOICE)}
          value={query}
          onChange={search}
          onKeyDown={handleKeyDown}
        />
      }
      listProps={listProps}
    />
  );
};
