import { MaxCount, MaxLength } from '@discord/core';
import { useRef, useState } from 'react';
import type { SavedCustomTheme } from '@discord/settings';
import { intl, t } from '@discord/i18n';
import {
  ChannelTextArea,
  ListNavigatorProvider,
  ListThin,
  Modal,
  SearchBar,
  type ModalRenderProps,
} from 'discord-mana';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { DestinationRow } from '@/features/message-modals/components/DestinationRow';
import { useDestinationList } from '@/features/message-modals/hooks/useDestinationList';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import { getDestinationId, NO_CHANNEL, type Destination } from '@/features/message-modals/lib/destinations';
import { shareTheme } from '@/features/account/lib/shareTheme';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './ShareThemeModal.module.css';

const LIST_PADDING = 16;

export interface ShareThemeModalProps extends ModalRenderProps {
  theme: SavedCustomTheme;

  /** In the order to show them, like the most recent first. */
  destinations: Destination[];
}

export const ShareThemeModal = ({ theme, destinations, ...props }: ShareThemeModalProps) => {
  const [message, setMessage] = useState('');
  const isSending = useRef(false);
  const emojiPicker = useEmojiPicker(NO_CHANNEL);
  const resolvers = useEditorResolvers(NO_CHANNEL, emojiPicker.guilds);

  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    limit: MaxCount.ForwardDestinations,
    clearsSearch: false,
  });

  const canSend = selected.length > 0 && message.length <= MaxLength.Message;

  const send = async () => {
    if (!canSend || isSending.current) {
      return;
    }

    isSending.current = true;
    await shareTheme(theme, selected, message.trim());
    void props.onClose();
  };

  const { navigator, listProps } = useDestinationList({
    destinations: matches,

    renderDestination: (destination, position) => (
      <DestinationRow
        key={getDestinationId(destination)}
        destination={destination}
        position={position}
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
        input={<SearchBar {...searchProps} />}
        actionBarInput={
          <ChannelTextArea
            disableThemedBackground
            type="SHARE_CUSTOM_CLIENT_THEME_INPUT"
            innerClassName={styles.message}
            placeholder={intl.string(t.MESSAGE_FORWARD_MESSAGE_PLACEHOLDER)}
            channelId={NO_CHANNEL.id}
            resolvers={resolvers}
            emojiPickerProps={emojiPicker}
            maxCharacterCount={MaxLength.Message}
            value={message}
            onChange={setMessage}
            onSubmit={() => {
              void send();

              return { shouldClear: false };
            }}
          />
        }
        actions={[{ text: intl.string(t.SEND), variant: 'primary', disabled: !canSend, onClick: () => void send() }]}
      >
        <ListThin {...listProps} disableFocusRingScope paddingTop={LIST_PADDING} paddingBottom={LIST_PADDING} />
      </Modal>
    </ListNavigatorProvider>
  );
};
