import type { Message } from '@discord/core';
import type { PluginHelpers } from '@discord/plugin-api';
import type { ComponentType } from 'react';
import type { HelperTools } from './types';
import { withAfter } from './wrap';

interface AccessoriesProps {
  message: Message;

  /** It's what was forwarded, in the message that did it. */
  isMessageSnapshot?: boolean;
}

export const createAddMessageExtra =
  ({ patch }: HelperTools): PluginHelpers['addMessageExtra'] =>
  (Extra) =>
    patch<ComponentType<AccessoriesProps>>('@mana/messages/Message/Message', 'MessageAccessories', (Original) =>
      withAfter(Original, ({ message, isMessageSnapshot }) => !isMessageSnapshot && <Extra message={message} />),
    );
