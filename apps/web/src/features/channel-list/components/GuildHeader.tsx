import type { Guild } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  Clickable,
  GroupPlusIcon,
  GuildBadge,
  Popout,
  Text,
  Tooltip,
} from 'discord-mana';
import { useRef, useState, type Ref } from 'react';
import { openInvite } from '@/features/invites';
import { getGuildBannerURL } from '@/shared/lib/cdn';
import { GuildBanner } from './GuildBanner';
import styles from './GuildHeader.module.css';
import { HeaderMenu } from './HeaderMenu';

const BANNER_SIZE = 480;
const MENU_SPACING = 4;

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
  const banner = isBannerShown && getGuildBannerURL(guild, BANNER_SIZE, isHovered);

  const badge = (
    <GuildBadge
      className={styles.badge}
      guild={{
        id: guild.id,
        features: guild.features,
        premiumTier: guild.premium_tier,
        premiumSubscriberCount: guild.premium_subscription_count ?? 0,
      }}
      tooltipColor="primary"
      tooltipPosition="bottom"
    />
  );

  return (
    <header
      ref={ref}
      className={clsx(styles.header, banner && styles.withBanner)}
      data-has-banner={Boolean(banner)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div ref={contentRef} className={styles.content}>
        <Popout
          targetElementRef={contentRef}
          position="bottom"
          align="center"
          spacing={MENU_SPACING}
          renderPopout={({ closePopout }) => <HeaderMenu guild={guild} onClose={closePopout} />}
        >
          {(popoutProps, { isShown }) => {
            const Arrow = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

            return (
              <Clickable
                {...popoutProps}
                className={styles.button}
                aria-label={intl.formatToPlainString(t.GUILD_SIDEBAR_ACTIONS_BUTTON, { guildName: guild.name })}
              >
                <div className={styles.name}>
                  {badge}

                  <Text variant="body-md/semibold" color="none" lineClamp={1}>
                    {guild.name}
                  </Text>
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
    </header>
  );
};
