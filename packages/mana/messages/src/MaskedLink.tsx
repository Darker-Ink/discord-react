import { memo, useCallback, type MouseEvent, type MouseEventHandler, type ReactNode } from 'react';
import { Anchor, type AnchorProps } from '@discord-mana/components';

/** Drops script-running urls, like the client's link sanitizer. */
export const sanitizeUrl = (url: string | undefined) => {
  if (url == null) return null;
  try {
    const { protocol } = new URL(url, 'https://localhost');
    if (protocol.startsWith('javascript:') || protocol.startsWith('vbscript:') || protocol.startsWith('data:')) {
      return null;
    }
  } catch {
    return null;
  }
  return url;
};

/** A click on a link from a message, a profile or an embed. */
export interface LinkClick {
  href: string;
  /** The reader can see where it goes, as its text is the address. */
  trusted: boolean;
  /** The browser doesn't follow it by itself. */
  shouldConfirm: boolean;
}

export interface MaskedLinkConfig {
  /** The client opens its own links in-app and untrusted ones behind a confirmation; apps can hook in here. */
  onLinkClick?: (event: MouseEvent<HTMLElement>, click: LinkClick) => void;
}

const maskedLinkConfig: MaskedLinkConfig = {};

export const configureMaskedLink = (config: MaskedLinkConfig) => {
  Object.assign(maskedLinkConfig, config);
};

export interface MaskedLinkProps extends Omit<AnchorProps, 'onClick' | 'children'> {
  href?: string;
  title?: string;
  children?: ReactNode;
  /** Runs before the app's own handling, which is skipped when this prevents the default. */
  onClick?: MouseEventHandler<HTMLElement>;
  trusted?: boolean;
  shouldConfirm?: boolean;
  messageId?: string;
  channelId?: string;
}

/** A link from message content or an embed: always opens in a new tab and goes through the click handler. */
export const MaskedLink = memo(
  ({
    onClick,
    trusted = false,
    shouldConfirm = false,
    title,
    href,
    children,
    messageId: _messageId,
    channelId: _channelId,
    ...props
  }: MaskedLinkProps) => {
    const safeHref = sanitizeUrl(href) ?? undefined;
    const handleClick = useCallback(
      (event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (shouldConfirm) event.preventDefault();
        if (safeHref != null) maskedLinkConfig.onLinkClick?.(event, { href: safeHref, trusted, shouldConfirm });
      },
      [onClick, safeHref, trusted, shouldConfirm],
    );
    const handleAuxClick = useCallback(
      (event: MouseEvent<HTMLElement>) => {
        if (event.button === 1) handleClick(event);
      },
      [handleClick],
    );
    return (
      <Anchor
        {...props}
        title={title}
        target="_blank"
        rel="noreferrer noopener"
        href={safeHref}
        onClick={handleClick}
        onAuxClick={handleAuxClick}
      >
        {children ?? title}
      </Anchor>
    );
  },
);

MaskedLink.displayName = 'MaskedLink';
