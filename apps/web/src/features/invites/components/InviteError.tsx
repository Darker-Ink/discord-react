import { intl, t } from '@discord-react/intl';
import type { ReactNode } from 'react';
import { APIError } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { Clickable, Text } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { HelpLink } from '@/shared/components/ExternalLink';
import styles from './InviteError.module.css';

const INVITES_ARTICLE = '208866998';

interface InviteErrorProps {
  error: unknown;

  /** Opens the server's list of invites, for those who can manage it. */
  onViewInvites?: () => void;
}

const isTooMany = (error: unknown) => {
  return error instanceof APIError && error.code === RESTJSONErrorCodes.MaximumNumberOfInvitesReached;
};

const LinkText = ({ children }: { children: ReactNode }) => (
  <Text tag="span" variant="body-xs/normal" color="text-link">
    {children}
  </Text>
);

/** Why there's no link. */
export const InviteError = ({ error, onViewInvites }: InviteErrorProps) => {
  let message: ReactNode = errorMessage(error);

  if (isTooMany(error)) {
    message = onViewInvites ? (
      <>
        {intl.format(t.TOO_MANY_INVITES_ERROR, {
          inviteListHook: (text, key) => (
            <Clickable key={key} className={styles.link} onClick={onViewInvites}>
              <LinkText>{text}</LinkText>
            </Clickable>
          ),

          inviteHelpHook: (text, key) => (
            <HelpLink key={key} article={INVITES_ARTICLE}>
              <LinkText>{text}</LinkText>
            </HelpLink>
          ),
        })}
      </>
    ) : (
      intl.string(t.TOO_MANY_INVITES_ERROR_MEMBER)
    );
  }

  return (
    <Text className={styles.error} variant="body-xs/normal" color="text-feedback-critical">
      {message}
    </Text>
  );
};
