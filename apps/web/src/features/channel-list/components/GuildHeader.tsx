import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  Clickable,
  GroupPlusIcon,
  GuildHeaderBadge,
  GuildProfileActionsContext,
  Popout,
  Text,
  Tooltip,
} from 'discord-mana';
import { useRef, useState, type Ref } from 'react';
import { openBoosts } from '@/features/boosts';
import { useShownMemberCount } from '@/features/channel-list/hooks/useShownMemberCount';
import { setServerMenuOpen, useIsServerMenuOpen } from '@/features/channel-list/lib/serverMenu';
import { renderMoveItem } from '@/features/guild-list';
import { openInvite } from '@/features/invites';
import { GuildMenu } from '@/shared/components/GuildMenu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getBadgeGuild } from '@/shared/lib/getBadgeGuild';
import { getGuildBannerURL } from '@/shared/lib/cdn';
import { GuildBanner } from './GuildBanner';
import styles from './GuildHeader.module.css';
import { HeaderMenu } from './HeaderMenu';

const BANNER_SIZE = 480;
const MENU_SPACING = 4;
const BADGE_ACTIONS = { onOpenGuildBoosting: openBoosts };

interface GuildHeaderProps {
  guild: Guild;

  /** False when the channels scrolled over it. */
  isBannerShown: boolean;

  ref: Ref<HTMLElement>;
}

/** The name of the server, over its banner if it has one. Clicking it opens the menu of the server. */
export const GuildHeader = ({ guild, isBannerShown, ref }: GuildHeaderProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isMenuOpen = useIsServerMenuOpen();
  const memberCount = useShownMemberCount(guild.id);
  const banner = isBannerShown && getGuildBannerURL(guild, BANNER_SIZE, isHovered);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <GuildMenu guildId={guild.id} onClose={onClose}>
      {renderMoveItem(guild.id)}
    </GuildMenu>
  ));

  const badge = (
    <GuildProfileActionsContext.Provider value={BADGE_ACTIONS}>
      <GuildHeaderBadge guild={getBadgeGuild(guild)} isMember />
    </GuildProfileActionsContext.Provider>
  );

  return (
    <header
      ref={ref}
      className={clsx(styles.header, banner && styles.withBanner)}
      data-has-banner={Boolean(banner)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onContextMenu={openContextMenu}
    >
      <div ref={contentRef} className={styles.content}>
        <Popout
          targetElementRef={contentRef}
          position="bottom"
          align="center"
          spacing={MENU_SPACING}
          autoInvert={false}
          shouldShow={isMenuOpen}
          onRequestOpen={() => setServerMenuOpen(true)}
          onRequestClose={() => setServerMenuOpen(false)}
          renderPopout={() => <HeaderMenu guild={guild} onClose={() => setServerMenuOpen(false)} />}
        >
          {(popoutProps, { isShown }) => {
            const Arrow = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

            return (
              <Clickable
                {...popoutProps}
                className={clsx(styles.button, memberCount !== undefined && styles.withCount)}
                aria-label={intl.formatToPlainString(t.GUILD_SIDEBAR_ACTIONS_BUTTON, { guildName: guild.name })}
              >
                <div className={styles.name}>
                  {badge}

                  <div>
                    <Text variant="body-md/semibold" color="none" lineClamp={1}>
                      {guild.name}
                    </Text>

                    {memberCount !== undefined && (
                      <Text variant="body-xs/normal" color="none" className={styles.count}>
                        {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_TOTAL, { count: memberCount })}
                      </Text>
                    )}
                  </div>
                </div>

                <Arrow className={styles.arrow} size="xs" color="currentColor" />
              </Clickable>
            );
          }}
        </Popout>

        <Tooltip text={intl.string(t.INVITE_TO_SERVER)} position="bottom" ariaHidden>
          <Clickable
            className={styles.invite}
            aria-label={intl.string(t.INVITE_TO_SERVER)}
            onClick={() => openInvite(guild.id)}
          >
            <GroupPlusIcon size="refresh_sm" color="currentColor" />
          </Clickable>
        </Tooltip>
      </div>

      {banner && <GuildBanner src={banner} />}
      {contextMenu}
    </header>
  );
};
