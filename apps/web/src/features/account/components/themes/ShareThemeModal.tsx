import { useState } from 'react';
import type { SavedCustomTheme } from '@discord-react/settings';
import { ChannelTextArea, Modal, SearchBar, type ModalRenderProps } from 'discord-mana';
import { DestinationRow } from '@/features/message-modals/components/DestinationRow';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import { createDestinationList } from '@/features/message-modals/lib/createDestinationList';
import { getDestinationId, type Destination } from '@/features/message-modals/lib/destinations';
import { useSubmit } from '@/features/modals';
import { shareTheme } from '@/features/account/lib/shareTheme';
import styles from './ShareThemeModal.module.css';

const MAX_DESTINATIONS = 5;
const MAX_LENGTH = 2000;

export interface ShareThemeModalProps extends ModalRenderProps {
  theme: SavedCustomTheme;

  /** In the order to show them, like the most recent first. */
  destinations: Destination[];
}

export const ShareThemeModal = ({ theme, destinations, ...props }: ShareThemeModalProps) => {
  const [message, setMessage] = useState('');

  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    limit: MAX_DESTINATIONS,
  });

  const { submit, isPending, error } = useSubmit(() => shareTheme(theme, selected, message.trim()), props.onClose);
  const canSend = selected.length > 0 && message.length <= MAX_LENGTH;

  return (
    <Modal
      {...props}
      title="Share custom theme"
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      input={<SearchBar {...searchProps} />}
      listProps={createDestinationList({
        destinations: matches,
        emptyText: 'We searched far and wide. Unfortunately, no results were found.',
        label: 'Places to share to',

        renderDestination: (destination) => (
          <DestinationRow
            key={getDestinationId(destination)}
            destination={destination}
            isSelected={isSelected(destination)}
            isDisabled={isFull && !isSelected(destination)}
            onToggle={() => toggle(destination)}
          />
        ),
      })}
      actionBarInputLayout="chat-input"
      actionBarInput={
        <ChannelTextArea
          disableThemedBackground
          type="SHARE_CUSTOM_CLIENT_THEME_INPUT"
          innerClassName={styles.message}
          placeholder="Add an optional message..."
          maxCharacterCount={MAX_LENGTH}
          value={message}
          onChange={setMessage}
          onSubmit={() => {
            if (canSend) {
              void submit();
            }

            return { shouldClear: false };
          }}
        />
      }
      actions={[
        { text: 'Send', variant: 'primary', disabled: !canSend, loading: isPending, onClick: () => void submit() },
      ]}
    />
  );
};
