import type { Channel } from '@discord/core';
import type { ButtonPlaces, PluginButton, PluginHelpers } from '@discord/plugin-api';
import type { HeaderBarIconComponentProps } from 'discord-mana';
import { createContext, useContext, type ComponentType } from 'react';
import type { ChannelToolbar } from '@/features/chat/components/ChannelToolbar';
import type { MessageInput } from '@/features/composer/components/MessageInput';
import type { MessageToolbar } from '@/features/messages/components/MessageToolbar';
import type { HelperTools } from './types';
import { withBefore, withContext } from './wrap';
import styles from './PluginInputButton.module.css';

type Create<Place extends keyof ButtonPlaces> = (props: ButtonPlaces[Place]) => PluginButton | null;

/** The chat input doesn't know its channel itself. */
const ChannelContext = createContext<Channel | null>(null);

ChannelContext.displayName = 'PluginChannelContext';

const addMessageButton = ({ patch, getPart }: HelperTools, create: Create<'message'>) => {
  const Button = (props: ButtonPlaces['message']) => {
    const { HoverBarButton } = getPart('mana');
    const button = create(props);

    return button && <HoverBarButton icon={button.icon} label={button.label} onClick={button.onClick} />;
  };

  return patch<typeof MessageToolbar>('@/features/messages/components/MessageToolbar', 'MessageToolbar', (Original) =>
    withBefore(Original, ({ message }) => <Button message={message} />),
  );
};

const addHeaderButton = ({ patch, getPart }: HelperTools, create: Create<'header'>) => {
  const Button = (props: ButtonPlaces['header']) => {
    const { HeaderBar } = getPart('mana');
    const button = create(props);

    return (
      button && (
        <HeaderBar.Icon
          icon={button.icon as ComponentType<HeaderBarIconComponentProps>}
          tooltip={button.label}
          aria-label={button.label}
          selected={button.isActive}
          onClick={button.onClick}
        />
      )
    );
  };

  return patch<typeof ChannelToolbar>('@/features/chat/components/ChannelToolbar', 'ChannelToolbar', (Original) =>
    withBefore(Original, ({ channel }) => <Button channel={channel} />),
  );
};

const addInputButton = ({ patch, getPart }: HelperTools, create: Create<'chat-input'>) => {
  const Button = (props: ButtonPlaces['chat-input']) => {
    const { ChannelTextAreaButton, Tooltip } = getPart('mana');
    const button = create(props);
    const Icon = button?.icon;

    return (
      button &&
      Icon && (
        <div className={styles.space}>
          <Tooltip text={button.label} ariaHidden>
            <ChannelTextAreaButton
              className={styles.button}
              aria-label={button.label}
              isActive={button.isActive}
              onClick={button.onClick}
            >
              <Icon size="refresh_sm" color="currentColor" />
            </ChannelTextAreaButton>
          </Tooltip>
        </div>
      )
    );
  };

  const undoContext = patch<typeof MessageInput>(
    '@/features/composer/components/MessageInput',
    'MessageInput',
    (Original) => withContext(Original, ChannelContext, ({ isDisabled, channel }) => (isDisabled ? null : channel)),
  );

  const ButtonInInput = () => {
    const channel = useContext(ChannelContext);

    return channel && <Button channel={channel} />;
  };

  const undoButton = patch<ComponentType<object>>(
    '@mana/slate/components/ChannelTextArea/ChannelTextAreaButtons',
    'ChannelTextAreaButtons',
    (Original) => withBefore(Original, () => <ButtonInInput />),
  );

  return () => {
    undoButton();
    undoContext();
  };
};

const ADDERS: { [Place in keyof ButtonPlaces]: (tools: HelperTools, create: Create<Place>) => () => void } = {
  message: addMessageButton,
  header: addHeaderButton,
  'chat-input': addInputButton,
};

export const createAddButton =
  (tools: HelperTools): PluginHelpers['addButton'] =>
  (place, create) =>
    ADDERS[place](tools, create);
