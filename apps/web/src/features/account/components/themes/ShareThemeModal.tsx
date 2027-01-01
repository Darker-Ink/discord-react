import { useState } from 'react';
import type { SavedCustomTheme } from '@discord-react/settings';
import { intl, t } from '@discord-react/intl';
import { ChannelTextArea, ListNavigatorProvider, Modal, SearchBar, type ModalRenderProps } from 'discord-mana';
import { DestinationRow } from '@/features/message-modals/components/DestinationRow';
import { useDestinationList } from '@/features/message-modals/hooks/useDestinationList';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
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

  const { navigator, listProps } = useDestinationList({
    destinations: matches,
    emptyText: intl.string(t.SEARCH_NO_RESULTS),

    renderDestination: (destination) => (
      <DestinationRow
        key={getDestinationId(destination)}
        destination={destination}
        isSelected={isSelected(destination)}
        isDisabled={isFull && !isSelected(destination)}
        onToggle={() => toggle(destination)}
      />
    ),
  });

  return (
    <ListNavigatorProvider navigator={navigator}>
      <Modal
        {...props}
        title={intl.string(t.CUSTOM_THEME_SHARE_TO_HEADING)}
        notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
        input={<SearchBar {...searchProps} />}
        listProps={listProps}
        actionBarInputLayout="chat-input"
        actionBarInput={
          <ChannelTextArea
            disableThemedBackground
            type="SHARE_CUSTOM_CLIENT_THEME_INPUT"
            innerClassName={styles.message}
            placeholder={intl.string(t.MESSAGE_FORWARD_MESSAGE_PLACEHOLDER)}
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
          {
            text: intl.string(t.SEND),
            variant: 'primary',
            disabled: !canSend,
            loading: isPending,
            onClick: () => void submit(),
          },
        ]}
      />
    </ListNavigatorProvider>
  );
};
