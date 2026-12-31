import { useEffect, useId, type ReactNode } from 'react';
import type { PopoutProps } from '@discord-mana/components';
import { useMessageHoverBar } from '../HoverBar/MessageHoverBar';
import { useMessageActions } from '../MessageComponents/MessageActions';
import { useMessageResolvers } from '../MessageComponents/resolvers';
import { UserPopout } from '../UserProfile/UserPopout';
import { UserPopoutContainer } from '../UserProfile/UserPopoutContainer';
import type { APIMessage, APIUser } from './types';

/** Whether names and pictures open profiles: it needs the profile data, or a popout of the app's own. */
export const useHasUserPopout = () => {
  const { getUserProfile } = useMessageResolvers();
  const { renderUserPopout } = useMessageActions();

  return getUserProfile != null || renderUserPopout != null;
};

/** Keeps the message highlighted, with its hover bar, for as long as it's there. */
const KeepHighlighted = ({ children }: { children: ReactNode }) => {
  const key = useId();
  const { setPopoutOpen } = useMessageHoverBar();

  useEffect(() => {
    setPopoutOpen(key, true);

    return () => setPopoutOpen(key, false);
  }, [key, setPopoutOpen]);

  return children;
};

export interface MessageUserPopoutProps extends Pick<PopoutProps, 'children' | 'targetElementRef'> {
  message: Pick<APIMessage, 'channel_id'>;
  user: APIUser;
  guildId: string | null;
}

/** The profile that a name or picture in a message opens. */
export const MessageUserPopout = ({ message, user, guildId, ...props }: MessageUserPopoutProps) => {
  const { renderUserPopout } = useMessageActions();
  const hasPopout = useHasUserPopout();
  const target = { user, guildId, channelId: message.channel_id };

  return (
    <UserPopoutContainer
      {...target}
      {...props}
      position="right"
      clickTrap
      renderPopout={
        hasPopout
          ? ({ closePopout }) => (
              <KeepHighlighted>
                {renderUserPopout ? (
                  renderUserPopout({ ...target, closePopout })
                ) : (
                  <UserPopout {...target} closePopout={closePopout} />
                )}
              </KeepHighlighted>
            )
          : undefined
      }
    />
  );
};

MessageUserPopout.displayName = 'MessageUserPopout';
