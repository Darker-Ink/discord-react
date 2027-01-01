import { useId, useRef, type MouseEventHandler } from 'react';
import clsx from 'clsx';
import { Clickable, Popout } from '@discord-mana/components';
import { AppsIcon, ChevronSmallRightIcon, CommandSlashIcon } from '@discord-mana/icons';
import { useMessageHoverBar } from '../HoverBar/MessageHoverBar';
import { useMessageActions } from '../MessageComponents/MessageActions';
import { createResolver, useMessageResolvers, type APIResolvedMember } from '../MessageComponents/resolvers';
import { getMessageAuthor, MessageUsername } from './MessageHeader';
import { useMessageI18n } from './messageI18n';
import { useCompactTimestampWidthClass } from './MessageTimestamp';
import { MessageUserPopout, useHasUserPopout } from './MessageUserPopout';
import { RepliedMessage } from './RepliedMessage';
import { MessageType, type APIMessage, type APIUser } from './types';
import styles from './Message.module.css';

const APPLICATION_COMMAND = 2;

interface CommandUserProps {
  message: APIMessage;
  user: APIUser;
  member?: APIResolvedMember;
  /** The user that the command was used on. */
  isTarget?: boolean;
  compact: boolean;
}

const CommandUser = ({ message, user: givenUser, member, isTarget = false, compact }: CommandUserProps) => {
  const resolver = createResolver(useMessageResolvers(), message.resolved);
  const avatarRef = useRef<HTMLImageElement>(null);
  const usernameRef = useRef<HTMLElement>(null);
  const hasPopout = useHasUserPopout();
  const channel = resolver.channel(message.channel_id);
  const user = resolver.user(givenUser.id) ?? givenUser;
  const popoutProps = { message, user: user as APIUser, guildId: message.guild_id ?? channel?.guild_id ?? null };
  const badge = (
    <div className={styles.replyBadge}>
      <CommandSlashIcon className={styles.commandIcon} />
    </div>
  );
  return (
    <>
      {compact ? (
        isTarget ? null : (
          badge
        )
      ) : (
        <MessageUserPopout {...popoutProps} targetElementRef={avatarRef}>
          {(triggerProps) => (
            <img
              ref={avatarRef}
              {...(hasPopout ? triggerProps : null)}
              alt=""
              src={resolver.avatarURL(user, 16) ?? undefined}
              className={clsx(styles.executedCommandAvatar, { [styles.clickable]: hasPopout })}
              data-user-id={user.id}
            />
          )}
        </MessageUserPopout>
      )}
      <MessageUserPopout {...popoutProps} targetElementRef={usernameRef}>
        {({ onClick, ...triggerProps }, { isShown }) => (
          <MessageUsername
            userId={user.id}
            compact
            className={isTarget ? styles.targetUsername : undefined}
            author={getMessageAuthor(user, resolver, member)}
            channel={channel}
            usernameRef={usernameRef}
            popoutProps={hasPopout ? triggerProps : undefined}
            showPopout={isShown}
            onClick={hasPopout ? onClick : undefined}
          />
        )}
      </MessageUserPopout>
    </>
  );
};

const CommandName = ({ message, name }: { message: APIMessage; name: string }) => {
  const ref = useRef<HTMLElement>(null);
  const key = useId();
  const { setPopoutOpen } = useMessageHoverBar();
  const { renderUsedCommandPopout } = useMessageActions();
  // What someone used from a menu has nothing that was filled in.
  if (message.type !== MessageType.ChatInputCommand) return <div className={styles.commandName}>{name}</div>;
  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align="center"
      animation={Popout.Animation.FADE}
      onRequestOpen={() => setPopoutOpen(key, true)}
      onRequestClose={() => setPopoutOpen(key, false)}
      renderPopout={
        renderUsedCommandPopout != null
          ? ({ updatePosition }) =>
              renderUsedCommandPopout({ messageId: message.id, channelId: message.channel_id, updatePosition })
          : undefined
      }
    >
      {({ onClick, ...triggerProps }) => (
        <Clickable {...triggerProps} tag="span" innerRef={ref} onClick={onClick as MouseEventHandler<HTMLElement>}>
          <div className={clsx(styles.appLauncherOnboardingCommandName, styles.clickable)}>
            <AppsIcon size="custom" color="currentColor" height={10} width={10} className={styles.appsIcon} />
            {name}
          </div>
        </Clickable>
      )}
    </Popout>
  );
};

/** The "<user> used <command>" line above a command's response, and what it was used on. */
export const ExecutedCommand = ({
  message,
  compact = false,
}: {
  message: APIMessage;
  /** The compact message display: a slash in place of the avatar, lined up with the timestamps. */
  compact?: boolean;
}) => {
  const i18n = useMessageI18n();
  const widthClass = useCompactTimestampWidthClass(compact);
  const { interaction, interaction_metadata: metadata } = message;
  const name = interaction?.name_localized ?? interaction?.name;
  if (interaction == null || name == null || name === '') return null;
  const isCommand = metadata?.type === APPLICATION_COMMAND;
  const hasTargetMessage = isCommand && message.message_reference != null;
  const separator = (
    <ChevronSmallRightIcon size="xxs" color="currentColor" className={styles.executedCommandSeparator} />
  );
  return (
    <div
      className={clsx(styles.repliedMessage, styles.messageSpine, styles.executedCommand, widthClass)}
      aria-hidden={!compact}
    >
      {i18n.USED_COMMAND(
        <CommandUser message={message} user={interaction.user} member={interaction.member} compact={compact} />,
        <CommandName message={message} name={name} />,
      )}
      {hasTargetMessage ? (
        <>
          {separator}
          <RepliedMessage
            message={message}
            referencedMessage={message.referenced_message}
            compact={compact}
            showSpine={false}
          />
        </>
      ) : isCommand && metadata.target_user != null ? (
        <>
          {separator}
          <CommandUser message={message} user={metadata.target_user} isTarget compact={compact} />
        </>
      ) : null}
    </div>
  );
};

ExecutedCommand.displayName = 'ExecutedCommand';
