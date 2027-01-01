import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Avatar, AvatarSizes, Text } from '@discord-mana/components';
import { AUTOMOD_AVATAR } from '@discord-mana/icons/artwork';
import { BotTag, BotTagTypes } from '../Message/BotTag';
import { MessageTimestamp } from '../Message/MessageTimestamp';
import { getMessageTimestampId } from '../Message/MessageHeader';
import type { APIMessage } from '../Message/types';
import { SystemMessage } from './SystemMessage';
import { useSystemMessageI18n } from './systemMessageI18n';
import headerStyles from '../Message/Message.module.css';
import autoModAvatarStyles from './AutoModAvatar.module.css';
import incidentStyles from './Incident.module.css';

export interface AutoModMessageProps {
  message: Pick<APIMessage, 'id' | 'timestamp'>;
  compact?: boolean;
  /** What AutoMod did, after its name. */
  action?: ReactNode;
  children?: ReactNode;
}

/** A message from AutoMod, with its avatar, name and tag. */
export const AutoModMessage = ({ message, compact = false, action, children }: AutoModMessageProps) => {
  const i18n = useSystemMessageI18n();
  return (
    <SystemMessage
      className={clsx(incidentStyles.mainContainer, { [incidentStyles.compact]: compact })}
      iconNode={
        compact ? null : (
          <div className={autoModAvatarStyles.avatarContainer}>
            <Avatar src={AUTOMOD_AVATAR} size={AvatarSizes.SIZE_40} aria-label={i18n.AUTOMOD} />
          </div>
        )
      }
      iconContainerClassName={incidentStyles.iconContainer}
      compact={compact}
    >
      <div className={clsx(incidentStyles.content, { [incidentStyles.compact]: compact })}>
        <h2
          className={clsx(headerStyles.header, incidentStyles.usernameContainer, incidentStyles.spanCorrection, {
            [incidentStyles.compact]: compact,
          })}
        >
          <span>
            <div className={incidentStyles.spanCorrection}>
              <Text variant="body-md/normal" color="text-brand" tag="span" className={incidentStyles.username}>
                {i18n.AUTOMOD}
              </Text>
              <BotTag type={BotTagTypes.SYSTEM_DM} className={incidentStyles.systemTag} />
              {action}
            </div>
          </span>
          <MessageTimestamp
            id={getMessageTimestampId(message)}
            timestamp={message.timestamp}
            className={incidentStyles.spanCorrection}
          />
        </h2>
        <div className={clsx({ [incidentStyles.compact]: compact })}>{children}</div>
      </div>
    </SystemMessage>
  );
};

AutoModMessage.displayName = 'AutoModMessage';
